import { Elysia, t } from 'elysia';
import { oauth2 } from 'elysia-oauth2';
import { authData, authProvider } from '../variables/auth';
import { verifyJwt } from '../helpers/jwt';
import { bearer } from '@elysiajs/bearer';
import { getBearerData } from '../helpers/bearer';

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

    const idToken = tokens.idToken();
    const tokenContent = await verifyJwt(idToken);

    if (!tokenContent) return error('Unauthorized');

    // TODO: enter data into DB
    // console.log(tokenContent);

    return idToken;
  })
  .post('/logout', async ({ oauth2, bearer, error }) => {
    const bearerData = await getBearerData(bearer);
    if (!bearerData) return error('Unauthorized');

    // TODO: revoke access token (not jwt)

    // oauth2.revoke();
    // await revokeToken(token.value);
    // token.remove();
    return error('OK');
  })
  .get('/auth', async ({ bearer, error }) => {
    const bearerData = await getBearerData(bearer);
    if (!bearerData) return error('Unauthorized');
    // const userId = await getUserIdFromToken(token.value);
    // if (!userId) return error('Unauthorized');
    // return { userId };
    return error('OK');
  });
