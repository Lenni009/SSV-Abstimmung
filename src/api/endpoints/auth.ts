import { Elysia } from 'elysia';
import { TypeBox } from '@sinclair/typemap';
import { getUserIdFromToken, revokeToken, storeToken } from '../db';
import { LoginRequest } from '@/shared/types/auth';

export const authEndpoints = new Elysia({ name: 'auth' })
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
  })
  .get('/auth', async ({ cookie: { token }, error }) => {
    if (!token.value) return error('Unauthorized');
    const userId = await getUserIdFromToken(token.value);
    if (!userId) return error('Unauthorized');
    return { userId };
  });
