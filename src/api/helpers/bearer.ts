import { verifyBearerType } from '../typeGuards/bearer';
import { verifyJwt } from './jwt';

export async function getBearerData(bearer: unknown) {
  const isBearerValid = verifyBearerType(bearer);
  if (!isBearerValid) return;
  const jwtData = await verifyJwt(bearer);
  if ((jwtData?.exp ?? 0) * 1000 < Date.now()) return;
  return jwtData;
}
