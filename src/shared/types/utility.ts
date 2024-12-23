// returns the values of an object (as opposed to the keys by keyof)
export type ValueOf<T> = T[keyof T];
