import { verifyBearerType } from '../typeGuards/bearer';
import { verifyJwt } from './jwt';

export async function getBearerData(bearer: unknown) {
  const isBearerValid = verifyBearerType(bearer);
  if (!isBearerValid) return;
  const jwtData = await verifyJwt(bearer);
  return jwtData;
}
