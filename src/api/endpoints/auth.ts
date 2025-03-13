import { Elysia, t } from 'elysia';
import { oauth2 } from 'elysia-oauth2';
import { authData, authProvider } from '../variables/auth';
import { bearer } from '@elysiajs/bearer';
import { decodeJwt } from 'jose';
import { storeUser } from '../db';
import { generateUserId, getUserData } from '../helpers/userId';

export const authEndpoints = new Elysia({ name: 'auth' })
  .use(
    oauth2({
      [authProvider]: authData,
    })
  )
  .use(bearer())
  .get('/login', async ({ oauth2 }) => {
    const url = oauth2.createURL(authProvider, ['openid', 'profile', 'email']);

    return url.href;
  })
  .get('/callback', async ({ oauth2, error }) => {
    const tokens = await oauth2.authorize(authProvider);

    const accessToken = tokens.accessToken();
    const refreshToken = tokens.refreshToken();
    const tokenContent = decodeJwt(accessToken);

    const data = getUserData(tokenContent);
    if (!data) return error('Unauthorized');

    const { name: userName, email } = data;

    const userId = generateUserId(email);
    await storeUser(userName, userId);

    return { accessToken, refreshToken };
  })
  .post(
    '/logout',
    async ({ oauth2, body: { token: refreshToken }, error }) => {
      try {
        decodeJwt(refreshToken);
      } catch (e) {
        console.error(e);
        return error('Bad Request');
      }
      await oauth2.revoke(authProvider, refreshToken);
      return error('OK');
    },
    {
      body: t.Object({ token: t.String({ minLength: 1 }) }),
    }
  )
  .post(
    '/refresh',
    async ({ oauth2, body: { token: refreshToken }, error }) => {
      try {
        decodeJwt(refreshToken);
      } catch (e) {
        console.error(e);
        return error('Bad Request');
      }
      // get new tokens
      const tokens = await oauth2.refresh(authProvider, refreshToken);

      // invalidate old tokens
      try {
        await oauth2.refresh(authProvider, refreshToken);
      } catch (e) {
        console.error('failed to invalidate old token');
      }

      const accessToken = tokens.accessToken();
      const newRefreshToken = tokens.refreshToken();

      return { accessToken, refreshToken: newRefreshToken };
    },
    {
      body: t.Object({ token: t.String({ minLength: 1 }) }),
    }
  );
// .get('/auth', async ({ bearer, error }) => {
//   const { isValid } = await validateBearer(bearer);
//   if (!isValid) return error('Unauthorized');
//   // const userId = await getUserIdFromToken(token.value);
//   // if (!userId) return error('Unauthorized');
//   // return { userId };
//   return error('OK');
// });
