import { createRemoteJWKSet, jwtVerify } from 'jose';
import { realmURL } from '../variables/auth';
import { certUrlStore } from '../store/cert';

export async function verifyJwt(jwt: string) {
  const certUrl = await certUrlStore.getCertUrl();
  if (!certUrl) return;
  const JWKS = createRemoteJWKSet(new URL(certUrl));

  const { payload } = await jwtVerify(jwt, JWKS, {
    issuer: realmURL,
    audience: 'account',  // for refresh tokens, this is the same as realmURL
  });

  return payload;
}
