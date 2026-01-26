import { describe, expect, it } from 'vitest';
import { sortObjectBasedOnArray, sortObjectByValue } from '@@/app/utils/sort';

// app/utils/sort
describe('sortObjectBasedOnArray', () => {
  const testingObjects: [Record<string, unknown>, string[], Record<string, unknown>][] = [
    // happy path
    [
      { a: 'test', b: 'hi', c: 'test2', d: 'moin' },
      ['b', 'c', 'd', 'a'],
      { b: 'hi', c: 'test2', d: 'moin', a: 'test' },
    ],
    // empty sorting array
    [{ a: 'test', b: 'hi', c: 'test2', d: 'moin' }, [], { a: 'test', b: 'hi', c: 'test2', d: 'moin' }],
    // duplicate keys in sorting array
    [
      { a: 'test', b: 'hi', c: 'test2', d: 'moin' },
      ['a', 'b', 'a', 'c', 'd'],
      { b: 'hi', a: 'test', c: 'test2', d: 'moin' },
    ],
    // additional keys in sorting array
    [
      { a: 'test', b: 'hi', c: 'test2', d: 'moin' },
      ['b', 'a', 'd', 'f', 'e', 'c'],
      { b: 'hi', a: 'test', d: 'moin', c: 'test2' },
    ],
    // empty input object
    [{}, ['b', 'a', 'd', 'c', 'e', 'f'], {}],
    // too many keys in sorting array (somewhat duplicate as above I guess)
    [{ c: 'hi', d: 'moin' }, ['b', 'a', 'd', 'c'], { d: 'moin', c: 'hi' }],
    // not enough keys in sorting array
    [{ x: 1, y: 2, a: 3 }, ['a'], { a: 3, x: 1, y: 2 }],
    // numeric keys
    [
      { 1: 'test', 2: 'hi', 5: 'test2', 8: 'moin', 11: 'hello' },
      ['7', '3', '2', '11', '1'],
      { 2: 'hi', 1: 'test', 11: 'hello', 5: 'test2', 8: 'moin' },
    ],
  ];

  it.for(testingObjects)('should sort an object correctly', ([input, sortingArr, expectedOutput]) => {
    const sortedObj = sortObjectBasedOnArray(input, sortingArr);
    const sortedObjString = JSON.stringify(sortedObj);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(sortedObjString).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const obj: Record<string, unknown> = { b: 2, a: 1 };
    const sortingArr: string[] = ['a', 'b'];

    const originalJson = JSON.stringify(obj);

    sortObjectBasedOnArray(obj, sortingArr);

    const postSortJson = JSON.stringify(obj);

    expect(originalJson).toBe(postSortJson);
  });
});

describe('sortObjectByValue', () => {
  const testingObjects: [Record<string, number>, Record<string, number>][] = [
    // happy path
    [
      { a: 1, b: 2 },
      { b: 2, a: 1 },
    ],
    // "2" > "11" JS type coercion pitfall (make sure numbers are treated as numbers, not strings)
    [
      { a: 2, b: 11 },
      { b: 11, a: 2 },
    ],
  ];

  it.for(testingObjects)('should sort an object correctly', ([input, expectedOutput]) => {
    const sortedObj = sortObjectByValue(input);
    const sortedObjString = JSON.stringify(sortedObj);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(sortedObjString).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const obj: Record<string, number> = { b: 1, a: 2 };

    const originalJson = JSON.stringify(obj);

    sortObjectByValue(obj);

    const postSortJson = JSON.stringify(obj);

    expect(originalJson).toBe(postSortJson);
  });
});
