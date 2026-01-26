import { it, describe } from 'vitest';

// this technically tests library code, which should not happen, but a big security part of the app depends on it
describe('object validation', () => {
  // take cleanVoteResults() function and give inputs with different property orders. Make sure the resulting order is consistent with the schema.
  it.todo('should return properties in the correct order');
});
