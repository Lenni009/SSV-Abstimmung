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
  .get('/callback', async ({ oauth2, status }) => {
    const tokens = await oauth2.authorize(authProvider);

    const accessToken = tokens.accessToken();
    const refreshToken = tokens.refreshToken();
    const tokenContent = decodeJwt(accessToken);

    const data = getUserData(tokenContent);
    if (!data) return status('Unauthorized');

    const { name: userName, email } = data;

    const userId = generateUserId(email);
    await storeUser(userName, userId);

    return { accessToken, refreshToken };
  })
  .post(
    '/logout',
    async ({ oauth2, body: { token: refreshToken }, status }) => {
      try {
        decodeJwt(refreshToken);
      } catch (e) {
        console.error(e);
        return status('Bad Request');
      }
      await oauth2.revoke(authProvider, refreshToken);
      return status('OK');
    },
    {
      body: t.Object({ token: t.String({ minLength: 1 }) }),
    }
  )
  .post(
    '/refresh',
    async ({ oauth2, body: { token: refreshToken }, status }) => {
      try {
        decodeJwt(refreshToken);
      } catch (e) {
        console.error(e);
        return status('Bad Request');
      }
      // get new tokens
      const tokens = await oauth2.refresh(authProvider, refreshToken);

      // invalidate old tokens
      try {
        await oauth2.revoke(authProvider, refreshToken);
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
