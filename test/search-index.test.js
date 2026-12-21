// test/search-index.test.js
import { buildIndex, diacriticFold } from '../scripts/build-search-index.js';
import { SEARCH_INDEX_OPTIONS } from '../src/assets/js/search.js';

describe('diacriticFold', () => {
  test('folds Ukrainian diacritics to ASCII equivalents', () => {
    expect(diacriticFold('Іван')).toBe('Иван');
    expect(diacriticFold('березне')).toBe('березне');
    expect(diacriticFold('ЇЄҐ')).toBe('ИЕГ');
    expect(diacriticFold('їєґ')).toBe('иег');
    expect(diacriticFold('СОСНІВСЬКА')).toBe('СОСНИВСЬКА');
  });
});

describe('buildIndex', () => {
  const defenders = [
    { name: 'Іван Петренко', surname: 'Петренко', givenName: 'Іван', patronymic: '', locality: 'Березне', hromada: 'Березнівська', slug: 'petrenko-ivan', rank: 'сержант', awards: "Орден Державного Прем'єр", burialPlace: 'Березне' },
    { name: 'Петро Сидоренко', surname: 'Сидоренко', givenName: 'Петро', patronymic: '', locality: 'Малин', hromada: 'Малинська', slug: 'sydorenko-petro', rank: 'старший солдат', awards: '', burialPlace: 'Малин' },
    { name: 'Олена Коваленко', surname: 'Коваленко', givenName: 'Олена', patronymic: '', locality: 'Соснівка', hromada: 'Соснівська', slug: 'kovalenko-olena', rank: 'лейтенант', awards: 'Медаль За мужність', burialPlace: 'Соснівка' }
  ];

  const index = buildIndex(defenders);

  test('searches by name with diacritics folded', () => {
    const results = index.search('іван');
    expect(results.length).toBe(1);
    expect(results[0].slug).toBe('petrenko-ivan');
  });

  test('searches by locality', () => {
    const results = index.search('березне');
    expect(results.length).toBe(1);
    expect(results[0].slug).toBe('petrenko-ivan');
  });

  test('searches by hromada', () => {
    const results = index.search('малинська');
    expect(results.length).toBe(1);
    expect(results[0].slug).toBe('sydorenko-petro');
  });

  test('fuzzy search works', () => {
    const results = index.search('петрен');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  test('empty query returns no results', () => {
    const results = index.search('');
    expect(results.length).toBe(0);
  });
});

describe('vendored MiniSearch browser build', () => {
  const defenders = [
    { name: 'Іван Петренко', surname: 'Петренко', givenName: 'Іван', patronymic: '', locality: 'Березне', hromada: 'Березнівська', slug: 'petrenko-ivan', rank: 'сержант', awards: '', burialPlace: 'Березне' }
  ];

  test('loadJSON accepts index serialized by buildIndex and searches with folded query', async () => {
    // The same vendored ES build the browser loads at /assets/js/vendor/minisearch.js
    const MiniSearch = (await import('../src/assets/js/vendor/minisearch.js')).default;

    const built = buildIndex(defenders);
    const json = JSON.stringify(built.toJSON());

    // Options are NOT serialized with the index — pass the same SEARCH_INDEX_OPTIONS
    const loaded = MiniSearch.loadJSON(json, SEARCH_INDEX_OPTIONS);

    const results = loaded.search('іван');
    expect(results.length).toBe(1);
    expect(results[0].slug).toBe('petrenko-ivan');
    expect(results[0].name).toBe('Іван Петренко');
  });

  test('loadJSON rejects a non-string argument', async () => {
    const MiniSearch = (await import('../src/assets/js/vendor/minisearch.js')).default;
    const built = buildIndex(defenders);
    expect(() => MiniSearch.loadJSON(built.toJSON())).toThrow();
  });
});