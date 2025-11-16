import type { KeycloakUserData } from './user';

// https://github.com/atinux/nuxt-auth-utils?tab=readme-ov-file#server-utils
declare module '#auth-utils' {
  interface User extends KeycloakUserData {
    userId: string;
  }
}

export {};
