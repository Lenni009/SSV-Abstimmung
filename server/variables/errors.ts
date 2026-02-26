// this is kinda horrible regarding code duplication, but I couldn't work with TS to programmatically construct this object for some reason
export const errors = {
  badRequest: createError({
    status: 400,
    statusText: 'Bad Request',
  }),
  unauthorized: createError({
    status: 401,
    statusText: 'Unauthorized',
  }),
  forbidden: createError({
    status: 403,
    message: 'Forbidden',
  }),
  notFound: createError({
    status: 404,
    statusText: 'Not Found',
  }),
} as const;
