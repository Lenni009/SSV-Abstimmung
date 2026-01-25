// this is kinda horrible regarding code duplication, but I couldn't work with TS to programmatically construct this object for some reason
export const errors = {
  'Bad Request': createError({
    status: 400,
    statusText: 'Bad Request',
  }),
  Unauthorized: createError({
    status: 401,
    statusText: 'Unauthorized',
  }),
  Forbidden: createError({
    status: 403,
    message: 'Forbidden',
  }),
  'Not Found': createError({
    status: 404,
    statusText: 'Not Found',
  }),
} as const;
