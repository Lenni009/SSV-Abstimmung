import type { User } from '#auth-utils';
import { vi } from 'vitest';

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('../../node_modules/nuxt-auth-utils/dist/runtime/server/utils/session', () => ({
  requireUserSession: (): { user: User } => ({
    user: {
      name: 'Test User',
      email: 'test.user@stud.htwk-leipzig.de',
      emailHash: 'XRNIh5UnpAHjDnXn1u4+EE5FqMY0iG1v7AFfjrQx1KY=',
    },
    // id: '019c1605-a428-7000-b680-d25efb80cb0e',
  }),
}));
