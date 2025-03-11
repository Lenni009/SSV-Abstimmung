const clientSecret = process.env.OIDC_CLIENT_SECRET ?? '';

// type KeyCloakAuthData = [realmURL: string, clientId: string, clientSecret: string, redirectURI: string];
type GitLabAuthData = [baseURL: string, clientId: string, clientSecret: string | null, redirectURI: string];

// export const authDataDev: KeyCloakAuthData = [
//   'https://keycloak.imn.htwk-leipzig.de/realms/htwkalender-dev',
//   'htwkalender-dev',
export const authDataDev: GitLabAuthData = [
  'https://gitlab.dit.htwk-leipzig.de/',
  '5d51247d32d3b2dac3724cc5983acef68567e8a4b40b51b39a53c8931c9aed28',
  clientSecret,
  'http://localhost:5173/callback',
];

// export const authDataProd: KeyCloakAuthData = [
export const authDataProd: GitLabAuthData = [
  'https://keycloak.imn.htwk-leipzig.de/realms/vote',
  'vote',
  clientSecret,
  'https://vote.fsr.imn.htwk-leipzig.de/callback',
];
