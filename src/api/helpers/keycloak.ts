import { createRemoteJWKSet, jwtVerify } from 'jose';
import { keycloakUrlStore } from '../store/kcEndpoints';
import { tokenStore } from '../store/tokenStore';
import { clientId, clientSecret, realmURL } from '../variables/auth';
import { z } from 'zod';
import { verifyBearerType } from '../typeGuards/bearer';
import type { JwtValidation } from '../types/validation';

const KcIntrospectResponse = z.object({
  active: z.boolean(),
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

  return data?.active ?? false;
}

/**
 * Checks with the Keycloak public key whether a jwt is valid or not.
 * Only accepts access tokens
 * @param jwt the jwt to validate (access token)
 * @returns object with a boolean whether the data is valid and if yes also the jwt payload
 */
export async function validateJwtSignature(jwt: string): Promise<JwtValidation> {
  const { jwks_uri: certUrl } = await keycloakUrlStore.getUrls();
  const JWKS = createRemoteJWKSet(new URL(certUrl));

  try {
    // verify signature and expire timestamp
    const { payload } = await jwtVerify(jwt, JWKS, {
      issuer: realmURL,
      audience: 'account',
    });

    return {
      isValid: true,
      payload,
      jwt,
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

async function validateJwt(jwt: string): Promise<JwtValidation> {
  const [{ isValid, payload }, isActive] = await tokenStore.verifyToken(jwt);
  const isTokenValid = isValid && isActive;
  return {
    isValid: isTokenValid,
    jwt: isTokenValid ? jwt : null,
    payload: isTokenValid ? payload : null,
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
