export const verifyBearerType = (bearer: unknown): bearer is string => Boolean(bearer) && typeof bearer === 'string';
