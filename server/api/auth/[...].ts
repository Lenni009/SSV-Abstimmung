import KeycloakProvider from 'next-auth/providers/keycloak';
import { NuxtAuthHandler } from '#auth';
import { storeUser } from '~~/server/db';

export default NuxtAuthHandler({
  // a) Never hardcode your secret in your code!! and b) use a secure secret, `test-123` is **not** secure!!
  secret: process.env.APP_AUTH_SECRET,
  providers: [
    // @ts-expect-error You need to use .default here for it to work during SSR. May be fixed via Vite at some point
    KeycloakProvider.default({
      clientId: process.env.AUTH_CLIENT_ID ?? '',
      clientSecret: process.env.OIDC_CLIENT_SECRET ?? '',
      issuer: 'https://keycloak.imn.htwk-leipzig.de/realms/' + (process.env.AUTH_CLIENT_ID ?? ''),
    }),
  ],

  events: {
    // add entry to DB on login
    async signIn(message) {
      const { name: userName, email } = message.user;

      if (!userName || !email) return;

      const userId = await hashStringToHex(email);

      await storeUser(userName, userId);
    },
  },
});
