// this is kinda horrible regarding code duplication, but I couldn't work with TS to programmatically construct this object for some reason
export const errors = {
  'Bad Request': createError({
    statusCode: 400,
    statusMessage: 'Bad Request',
  }),
  Unauthorized: createError({
    statusCode: 401,
    statusMessage: 'Unauthorized',
  }),
  Forbidden: createError({
    statusCode: 403,
    message: 'Forbidden',
  }),
  'Not Found': createError({
    statusCode: 404,
    statusMessage: 'Not Found',
  }),
} as const;
