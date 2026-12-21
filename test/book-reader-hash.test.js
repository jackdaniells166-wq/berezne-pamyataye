// test/book-reader-hash.test.js
import { parseHash, updateHash } from '../src/assets/js/book-reader.js';

describe('parseHash', () => {
  test('parses valid page numbers', () => {
    expect(parseHash('#42')).toBe(42);
    expect(parseHash('#1')).toBe(1);
  });

  test('defaults to 1 for invalid or zero page numbers', () => {
    expect(parseHash('#0')).toBe(1);
    expect(parseHash('')).toBe(1);
    expect(parseHash('#abc')).toBe(1);
  });
});

describe('updateHash', () => {
  test('formats page numbers as hash strings', () => {
    expect(updateHash(5)).toBe('#5');
    expect(updateHash(563)).toBe('#563');
  });
});