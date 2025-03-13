export const clientSecret = process.env.OIDC_CLIENT_SECRET ?? '';

type KeyCloakAuthData = [realmURL: string, clientId: string, clientSecret: string, redirectURI: string];

const authDataDev: KeyCloakAuthData = [
  'https://keycloak.imn.htwk-leipzig.de/realms/htwkalender-dev',
  'htwkalender-dev',
  clientSecret,
  'http://localhost:5173/callback',
];

const authDataProd: KeyCloakAuthData = [
  'https://keycloak.imn.htwk-leipzig.de/realms/vote',
  'vote',
  clientSecret,
  'https://vote.fsr.imn.htwk-leipzig.de/callback',
];

export const authProvider = 'KeyCloak';
export const authData = process.env.NODE_ENV === 'production' ? authDataProd : authDataDev;

// the double comma is intended since we don't need to destructure the clientsecret
export const [realmURL, clientId, , redirectURI] = authData;
