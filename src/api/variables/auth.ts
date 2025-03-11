const clientSecret = process.env.OIDC_CLIENT_SECRET ?? '';

type KeyCloakAuthData = [realmURL: string, clientId: string, clientSecret: string, redirectURI: string];

export const authDataDev: KeyCloakAuthData = [
  'https://keycloak.imn.htwk-leipzig.de/realms/htwkalender-dev',
  'htwkalender-dev',
  clientSecret,
  'http://localhost:5173/callback',
];

// export const authDataProd: KeyCloakAuthData = [
export const authDataProd: KeyCloakAuthData = [
  'https://keycloak.imn.htwk-leipzig.de/realms/vote',
  'vote',
  clientSecret,
  'https://vote.fsr.imn.htwk-leipzig.de/callback',
];
