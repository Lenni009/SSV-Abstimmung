export const isObject = (obj: unknown): obj is object => Boolean(typeof obj === 'object' && obj);
