import { Elysia, t } from 'elysia';
import { oauth2 } from 'elysia-oauth2';
import { authData, authProvider } from '../variables/auth';
import { bearer } from '@elysiajs/bearer';
import { validateBearer } from '../helpers/keycloak';
import { decodeJwt } from 'jose';
import { z } from 'zod';
import { storeUser } from '../db';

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

    const UserData = z.object({
      name: z.string().trim().min(1),
      email: z.string().email(),
    });

    const { data, success } = UserData.safeParse(tokenContent);
    if (!success) return error('Unauthorized');

    const { name: userName, email } = data;
    // hashes the email to a 32-bit number, converts that to a hex number and makes it 8 digits long
    const userId = Bun.hash.crc32(email).toString(16).padStart(8, '0');
    await storeUser(userName, userId);

    return { accessToken, refreshToken };
  })
  .post('/logout', async ({ oauth2, bearer, error }) => {
    const { isValid, jwt } = await validateBearer(bearer);
    if (!isValid || !jwt) return error('Unauthorized');

    await oauth2.revoke(authProvider, jwt);
    return error('OK');
  })
  .get('/auth', async ({ bearer, error }) => {
    const { isValid } = await validateBearer(bearer);
    if (!isValid) return error('Unauthorized');
    // const userId = await getUserIdFromToken(token.value);
    // if (!userId) return error('Unauthorized');
    // return { userId };
    return error('OK');
  });
