import { createRemoteJWKSet, jwtVerify } from 'jose';
import { keycloakUrlStore } from '../store/kcEndpoints';
import { clientId, clientSecret, realmURL } from '../variables/auth';
import { z } from 'zod';
import { verifyBearerType } from '../typeGuards/bearer';
import type { JwtValidation } from '../types/validation';

const KcIntrospectResponse = z.object({
  isActive: z.boolean(),
});

/**
 * Checks with the Keycloak server whether a jwt is active or not
 * @param token either the access or refresh token
 * @returns boolean whether the jwt is active or not
 */
export async function getJwtActiveState(token: string) {
  const { introspection_endpoint: url } = await keycloakUrlStore.getUrls();

  // Create a base64 encoded string of "clientId:clientSecret"
  const authString = btoa(`${clientId}:${clientSecret}`);

  const headers = new Headers();
  headers.append('authorization', `Basic ${authString}`);
  headers.append('content-type', 'application/x-www-form-urlencoded');

  const constructBody = (token: string) =>
    new URLSearchParams({
      token_type_hint: 'requesting_party_token',
      token,
    });

  const res = await fetch(url, {
    headers,
    method: 'POST',
    body: constructBody(token),
  });
  const responseData: unknown = await res.json();

  const { data } = KcIntrospectResponse.safeParse(responseData);

  return data?.isActive ?? false;
}

/**
 * Checks with the Keycloak public key whether a jwt is valid or not
 * @param jwt the jwt to validate
 * @returns object with a boolean whether the data is valid and if yes also the jwt payload
 */
export async function validateJwtSignature(jwt: string): Promise<JwtValidation> {
  const { jwks_uri: certUrl } = await keycloakUrlStore.getUrls();
  const JWKS = createRemoteJWKSet(new URL(certUrl));

  const audiences: Record<string, string> = {
    Bearer: 'account',
    Refresh: realmURL,
    ID: clientId,
  };

  try {
    // verify signature and expire timestamp
    const { payload } = await jwtVerify(jwt, JWKS, {
      issuer: realmURL,
    });

    // verify audience
    // audience differs between token types
    const audience = payload.aud;
    const type = payload.typ;
    const isValid = typeof type === 'string' && type in audiences && audience === audiences[type];

    return {
      isValid,
      payload: isValid ? payload : null,
      jwt: isValid ? jwt : null,
    };
  } catch (e) {
    // the jwtVerify() function throws if it's invalid
    console.error(e);
    return {
      isValid: false,
      payload: null,
      jwt: null,
    };
  }
}

export async function validateJwt(jwt: string): Promise<JwtValidation> {
  const [{ isValid, payload }, isActive] = await Promise.all([validateJwtSignature(jwt), getJwtActiveState(jwt)]);
  const isTokenValid = isValid && isActive;
  return {
    isValid: isTokenValid,
    jwt: isTokenValid ? jwt : null,
    payload,
  };
}

export async function validateBearer(bearer: unknown): Promise<JwtValidation> {
  const bearerIsString = verifyBearerType(bearer);
  if (!bearerIsString)
    return {
      isValid: false,
      payload: null,
      jwt: null,
    };
  return await validateJwt(bearer);
}
