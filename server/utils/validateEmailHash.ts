import { z } from 'zod';

export const getEmailHash = (context: H3EventContext) =>
  z
    .object({ emailHash: z.hash('sha256', { enc: 'base64' }) })
    .catch({ emailHash: '' }) // oxlint-disable-line promise/prefer-await-to-then -- this is zod syntax, not vanilla js
    .parse(context);
