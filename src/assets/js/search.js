/**
 * Search UI Module
 * Handles client-side search with debounced input, keyboard navigation, result highlighting
 */

const DEBOUNCE_MS = 150;
const MIN_QUERY_LENGTH = 1;

/**
 * Highlight matched terms in text
 * @param {string} text - Text to highlight
 * @param {string} query - Search query
 * @returns {string} HTML with highlighted matches
 */
function highlightMatches(text, query) {
  if (!query || !text) return text;

  const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
  if (terms.length === 0) return text;

  let result = text;
  // Sort by length descending to handle overlapping matches
  terms.sort((a, b) => b.length - a.length);

  for (const term of terms) {
    const regex = new RegExp(`(${escapeRegExp(term)})`, 'gi');
    result = result.replace(regex, '<mark>$1</mark>');
  }
  return result;
}

/**
 * Diacritic folding for Ukrainian characters
 */
function diacriticFold(text) {
  if (!text) return '';
  return text
    .replace(/і/g, 'и')
    .replace(/ї/g, 'и')
    .replace(/є/g, 'е')
    .replace(/ґ/g, 'г')
    .replace(/І/g, 'И')
    .replace(/Ї/g, 'И')
    .replace(/Є/g, 'Е')
    .replace(/Ґ/g, 'Г');
}

/**
 * Custom tokenizer with diacritic folding
 */
function tokenize(text) {
  if (!text) return [];
  const folded = diacriticFold(text.toLowerCase());
  return folded.split(/[^\p{L}\p{N}]+/u).filter(t => t.length > 0);
}

/**
 * Escape special regex characters
 * @param {string} string - String to escape
 * @returns {string} Escaped string
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Create result item HTML
 * @param {Object} result - Search result from MiniSearch
 * @param {string} query - Search query for highlighting
 * @returns {string} HTML for result item
 */
function createResultHTML(result, query) {
  const { name, slug, locality, hromada, rank } = result;

  const highlightedName = highlightMatches(name, query);
  const highlightedLocality = highlightMatches(locality || '', query);
  const highlightedHromada = highlightMatches(hromada || '', query);
  const highlightedRank = highlightMatches(rank || '', query);

  return `
    <a href="/memorial/${slug}/" class="search-result-item" role="option">
      <span class="search-result-name">${highlightedName}</span>
      <span class="search-result-meta">
        ${highlightedRank ? `<span class="search-result-rank">${highlightedRank}</span>` : ''}
        ${highlightedLocality ? `<span class="search-result-locality">${highlightedLocality}</span>` : ''}
        ${highlightedHromada ? `<span class="search-result-hromada">${highlightedHromada}</span>` : ''}
      </span>
    </a>
  `;
}

/**
 * Index options — MUST mirror scripts/build-search-index.js buildIndex().
 * MiniSearch.loadJSON requires the full options (fields, storeFields,
 * searchOptions, tokenize, processTerm): none of them are serialized with
 * the index.
 */
export const SEARCH_INDEX_OPTIONS = {
  fields: ['name', 'locality', 'hromada', 'rank', 'awards', 'burialPlace'],
  storeFields: ['name', 'slug', 'locality', 'hromada', 'rank', 'surname', 'givenName', 'patronymic'],
  idField: 'slug',
  searchOptions: {
    fuzzy: 0.2,
    prefix: true,
    boost: { name: 2 }
  },
  tokenize,
  processTerm: (term) => diacriticFold(term.toLowerCase())
};

/**
 * Deserialize a search index built by scripts/build-search-index.js.
 * @param {string} indexJSON - Serialized index (JSON string)
 * @returns {Promise<MiniSearch>} Ready-to-search index instance
 */
export async function loadSearchIndex(indexJSON) {
  const MiniSearch = (await import('/assets/js/vendor/minisearch.js')).default;
  return MiniSearch.loadJSON(indexJSON, SEARCH_INDEX_OPTIONS);
}

export class SearchUI {
  /**
   * @param {MiniSearch} index - MiniSearch index instance
   * @param {HTMLElement} resultsContainer - Container element for search results
   * @param {Object} options - Configuration options
   */
  constructor(index, resultsContainer, options = {}) {
    this.index = index;
    this.resultsContainer = resultsContainer;
    this.input = options.input || document.getElementById('search-input');
    this.debounceTimer = null;
    this.selectedIndex = -1;
    this.currentResults = [];
    this.isOpen = false;

    this.bindEvents();
  }

  bindEvents() {
    if (!this.input) return;

    // Input event with debounce
    this.input.addEventListener('input', (e) => this.onInput(e));

    // Focus event - show results if there's a query
    this.input.addEventListener('focus', () => this.onFocus());

    // Keyboard navigation
    this.input.addEventListener('keydown', (e) => this.onKeyDown(e));

    // Click outside to close
    document.addEventListener('click', (e) => this.onDocumentClick(e));

    // Form submit prevention (handled by search)
    const form = this.input.closest('form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.search(this.input.value);
      });
    }
  }

  onInput(e) {
    const query = e.target.value.trim();

    // Clear previous debounce
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    // Debounce search
    this.debounceTimer = setTimeout(() => {
      this.search(query);
    }, DEBOUNCE_MS);
  }

  onFocus() {
    const query = this.input.value.trim();
    if (query.length >= MIN_QUERY_LENGTH && this.currentResults.length > 0) {
      this.showResults();
    }
  }

  onKeyDown(e) {
    switch (e.key) {
      case 'Escape':
        this.clear();
        this.input.blur();
        break;
      case 'ArrowDown':
        e.preventDefault();
        this.selectNext();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.selectPrev();
        break;
      case 'Enter':
        if (this.isOpen && this.selectedIndex >= 0) {
          e.preventDefault();
          this.selectCurrent();
        }
        break;
      case 'Tab':
        // Allow default tab behavior
        this.hideResults();
        break;
    }
  }

  onDocumentClick(e) {
    if (!this.input.contains(e.target) && !this.resultsContainer.contains(e.target)) {
      this.hideResults();
    }
  }

  search(query) {
    if (!query || query.length < MIN_QUERY_LENGTH) {
      this.clear();
      return;
    }

    try {
      const results = this.index.search(query);
      this.currentResults = results;
      this.selectedIndex = -1;
      this.renderResults(query);
      this.showResults();
    } catch (error) {
      console.error('Search error:', error);
      this.clear();
    }
  }

  renderResults(query) {
    if (!this.resultsContainer) return;

    if (this.currentResults.length === 0) {
      this.resultsContainer.innerHTML = `
        <div class="search-no-results" role="status">
          За запитом «${highlightMatches(query, query)}» нічого не знайдено
        </div>
      `;
      return;
    }

    const resultsHTML = this.currentResults
      .slice(0, 10) // Limit to 10 results
      .map(result => createResultHTML(result, query))
      .join('');

    this.resultsContainer.innerHTML = resultsHTML;
    this.resultsContainer.setAttribute('role', 'listbox');
    this.resultsContainer.setAttribute('aria-label', 'Результати пошуку');
  }

  showResults() {
    if (this.resultsContainer) {
      this.resultsContainer.hidden = false;
      this.resultsContainer.classList.add('active');
      this.isOpen = true;
    }
  }

  hideResults() {
    if (this.resultsContainer) {
      this.resultsContainer.hidden = true;
      this.resultsContainer.classList.remove('active');
      this.isOpen = false;
    }
  }

  clear() {
    this.currentResults = [];
    this.selectedIndex = -1;
    if (this.resultsContainer) {
      this.resultsContainer.innerHTML = '';
      this.hideResults();
    }
  }

  selectNext() {
    if (!this.isOpen || this.currentResults.length === 0) return;

    const maxIndex = Math.min(this.currentResults.length, 10) - 1;
    this.selectedIndex = Math.min(this.selectedIndex + 1, maxIndex);
    this.updateSelection();
  }

  selectPrev() {
    if (!this.isOpen || this.currentResults.length === 0) return;

    this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
    this.updateSelection();
  }

  updateSelection() {
    const items = this.resultsContainer.querySelectorAll('.search-result-item');
    items.forEach((item, index) => {
      const isSelected = index === this.selectedIndex;
      item.setAttribute('aria-selected', isSelected);
      item.classList.toggle('selected', isSelected);

      if (isSelected) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  selectCurrent() {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.currentResults.length) {
      const result = this.currentResults[this.selectedIndex];
      window.location.href = `/memorial/${result.slug}/`;
    }
  }

  /**
   * Initialize search UI with dynamic index loading
   * @param {string} indexUrl - URL to search.json
   * @param {Object} options - Configuration options
   * @returns {Promise<SearchUI>} SearchUI instance
   */
  static async init(indexUrl, options = {}) {
    try {
      const response = await fetch(indexUrl);
      if (!response.ok) throw new Error(`Failed to load search index: ${response.status}`);

      const indexJSON = await response.text();
      const index = await loadSearchIndex(indexJSON);

      const resultsContainer = options.resultsContainer || document.getElementById('search-results');
      const input = options.input || document.getElementById('search-input');

      return new SearchUI(index, resultsContainer, { input });
    } catch (error) {
      console.error('Failed to initialize search:', error);
      return null;
    }
  }
}