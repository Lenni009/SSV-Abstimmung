import { KeycloakUserData } from '#shared/types/user';
import { storeUser } from '@@/server/db/queries';
import { cookies } from '#shared/variables/cookies';

export default defineOAuthKeycloakEventHandler({
  async onSuccess(event, { user }) {
    const validatedUser: KeycloakUserData = KeycloakUserData.parse(user);
    const { name: userName, email } = validatedUser;

    const userId = await hashStringToBase64(email);

    const userSession = setUserSession(event, {
      // the id generator is open source, the email address is already in the token.
      // the userId is just the email address in a different format. So no security issue by including it here.
      user: { ...validatedUser, userId },
    });

    // store user data in DB
    const userStorePromise = storeUser(userName, userId);

    await Promise.all([userSession, userStorePromise]);

    const route = getCookie(event, cookies.route) || '/';
    deleteCookie(event, cookies['block-route']);

    console.log('route:', route);

    return sendRedirect(event, route);
  },
});
