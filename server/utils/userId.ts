import { UserData } from '@/shared/types/user';
import { validateBearer } from './keycloak';
import type { Connections } from '../endpoints/public/socket';

/**
 * Hashes the given email with SHA-256 and returns the base64 representation of the hash
 * @param email email address to generate the ID from
 * @returns the ID as a base64 string, including potential padding "="
 */
export const generateUserId = (email: string) => new Bun.CryptoHasher('sha256').update(email).digest('base64');

/**
 * gets the personal user data for the app from the token
 * @param payload The parsed token object in JSON form (not string)
 * @returns name and email data from the token
 */
export const getUserData = (payload: unknown) => {
  const { data } = UserData.safeParse(payload);
  return data;
};

/**
 * Generates a unique userId from a token
 * @param payload The parsed token object in JSON form (not string)
 * @returns the userId as a string, or undefined if something went wrong
 */
export function getUserIdFromToken(payload: unknown) {
  const data = getUserData(payload);
  if (!data) return;
  const { email } = data;
  const userId = generateUserId(email);
  return userId;
}

export async function bearerToUserId(bearer: unknown) {
  const { payload } = await validateBearer(bearer);
  const userId = getUserIdFromToken(payload);
  return userId;
}

export function findUserIdFromConnection(socketId: string, connections: Connections) {
  const connectionItems = connections.entries();
  const userConnection = connectionItems.find((item) => item[1]?.has(socketId));
  return userConnection?.[0];
}
