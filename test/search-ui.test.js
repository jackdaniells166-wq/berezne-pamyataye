// test/search-ui.test.js
import { SearchUI } from '../src/assets/js/search.js';
import MiniSearch from 'minisearch';

// Create a mock MiniSearch index
function createMockIndex() {
  const miniSearch = new MiniSearch({
    fields: ['name', 'locality', 'hromada'],
    storeFields: ['name', 'slug', 'locality', 'hromada'],
    idField: 'slug',
    searchOptions: {
      fuzzy: 0.2,
      prefix: true
    }
  });

  miniSearch.addAll([
    { name: 'Іван Петренко', slug: 'petrenko-ivan', locality: 'Березне', hromada: 'Березнівська' },
    { name: 'Петро Сидоренко', slug: 'sydorenko-petro', locality: 'Малин', hromada: 'Малинська' },
    { name: 'Олена Коваленко', slug: 'kovalenko-olena', locality: 'Соснівка', hromada: 'Соснівська' }
  ]);

  return miniSearch;
}

// Mock DOM environment
const mockInput = { value: '', addEventListener: () => {}, setAttribute: () => {}, closest: () => null };
const mockResultsContainer = {
  innerHTML: '',
  hidden: true,
  classList: { add: () => {}, remove: () => {}, toggle: () => {} },
  setAttribute: () => {},
  querySelectorAll: () => [],
  contains: () => false
};

global.document = {
  createElement: (tag) => ({
    tagName: tag.toUpperCase(),
    className: '',
    innerHTML: '',
    setAttribute: function() {},
    addEventListener: function() {},
    appendChild: function() {},
    querySelector: function() { return null; },
    querySelectorAll: function() { return []; },
    style: {},
    dataset: {},
    contains: () => false
  }),
  getElementById: (id) => {
    if (id === 'search-input') return mockInput;
    if (id === 'search-results') return mockResultsContainer;
    return null;
  },
  querySelector: (selector) => {
    if (selector === '#search-input') return mockInput;
    if (selector === '#search-results') return mockResultsContainer;
    return null;
  },
  querySelectorAll: () => [],
  addEventListener: () => {}
};

global.window = {
  addEventListener: () => {},
  location: { hash: '', href: 'http://localhost/' }
};

describe('SearchUI', () => {
  let mockIndex;
  let mockResultsContainer2;
  let ui;

  beforeEach(() => {
    mockIndex = createMockIndex();
    mockResultsContainer2 = {
      innerHTML: '',
      classList: { add: () => {}, remove: () => {}, toggle: () => {} },
      querySelectorAll: (selector) => {
        if (selector === '.search-result-item') {
          return [{
            setAttribute: () => {},
            classList: { toggle: () => {} },
            scrollIntoView: () => {}
          }];
        }
        return [];
      },
      setAttribute: () => {},
      hidden: true,
      contains: () => false
    };
    ui = new SearchUI(mockIndex, mockResultsContainer2);
  });

  test('search method finds results and renders them', () => {
    ui.search('іван');
    expect(mockResultsContainer2.innerHTML).toContain('petrenko-ivan');
  });

  test('search method handles empty query', () => {
    ui.search('');
    expect(mockResultsContainer2.innerHTML).toBe('');
  });

  test('search method handles no results', () => {
    ui.search('nonexistent');
    expect(mockResultsContainer2.innerHTML).toContain('search-no-results');
    expect(mockResultsContainer2.innerHTML).toContain('nonexistent');
  });
});