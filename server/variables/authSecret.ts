// random uuid to encrpyt the jwt token between frontend and backend
// we don't really care about user sessions if the server has to restart, so it's fine to reroll this whenever the server restarts
export const authSecret = Bun.password.hashSync(Bun.randomUUIDv7());
