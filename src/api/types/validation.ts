import type { JWTPayload } from 'jose';

export interface JwtValidation {
  payload: JWTPayload | null;
  jwt: string | null;
  isValid: boolean;
}
