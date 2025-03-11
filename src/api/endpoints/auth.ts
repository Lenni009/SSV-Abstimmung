import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import { revokeToken, storeToken } from '../db';
import { LoginRequest } from '@/shared/types/auth';
import { oauth2 } from 'elysia-oauth2';
import { authDataDev, authDataProd } from '../variables/auth';

// const authProvider = 'KeyCloak';
const authProvider = 'GitLab';
export const authEndpoints = new Elysia({ name: 'auth' })
  .use(
    oauth2({
      [authProvider]: process.env.NODE_ENV === 'production' ? authDataProd : authDataDev,
    })
  )
  .get('/auth', async ({ oauth2 }) => {
    const url = oauth2.createURL(authProvider, ['openid', 'profile', 'email']);
    console.log(url);

    return url.href;
  })
  .get('/callback', async ({ oauth2 }) => {
    // try {
    const tokens = await oauth2.authorize(authProvider);
    console.log(tokens);

    const accessToken = tokens.accessToken();

    console.log(accessToken);
    // } catch (e) {
    //   console.error(e);
    // }
    // send request to API with token
  })

  .post(
    '/login',
    async ({ body: { userName }, cookie: { token }, error }) => {
      const hashedUserName = await Bun.password.hash(userName);
      const userToken = btoa(hashedUserName);
      await storeToken(userName, userToken);
      token.set({
        value: userToken,
        maxAge: 60 * 60 * 24, // 24h,
      });
      return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
    },
    {
      body: TypeBox(LoginRequest),
    }
  )
  .post('/logout', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    await revokeToken(token.value);
    token.remove();
    return error('OK'); // this is here because otherwise the cookie wouldn't be sent for some reason I guess
  });
// .get('/auth', async ({ cookie: { token }, error }) => {
//   if (!token.value) return error('Unauthorized');
//   const userId = await getUserIdFromToken(token.value);
//   if (!userId) return error('Unauthorized');
//   return { userId };
// });
