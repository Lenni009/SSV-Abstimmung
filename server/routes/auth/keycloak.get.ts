import { KeycloakUserData } from '#shared/types/user';
import { cookies } from '#shared/variables/cookies';
import { storeUser } from '#server/db/inserts';

export default defineOAuthKeycloakEventHandler({
  async onSuccess(event, { user }) {
    const validatedUser = KeycloakUserData.parse(user);
    const { name: userName, email } = validatedUser;

    const emailHash = await hashStringToBase64(email);

    const userSession = setUserSession(event, {
      // the id generator is open source, the email address is already in the token.
      // the userId is just the email address in a different format. So no security issue by including it here.
      user: { ...validatedUser, emailHash },
    });

    // store user data in DB
    const userStorePromise = storeUser(userName, emailHash);

    await Promise.all([userSession, userStorePromise]);

    // oxlint-disable-next-line typescript/prefer-nullish-coalescing -- empty string should also go to "/"
    const route = getCookie(event, cookies.route) || '/';

    return sendRedirect(event, route);
  },
});
