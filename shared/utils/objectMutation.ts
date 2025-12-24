export function transformObj<T, U extends Record<string, T> = Record<string, T>>(
  obj: U,
  transformFunc: (entries: [key: string, value: T][]) => [key: string, value: T][],
): U {
  const clonedObj = structuredClone(obj);
  const entries = Object.entries(clonedObj);
  const transformedEntries = transformFunc(entries);
  const transformedObj = Object.fromEntries(transformedEntries);
  return transformedObj as U;
}
