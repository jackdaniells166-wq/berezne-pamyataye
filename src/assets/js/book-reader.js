/**
 * Book Reader Module
 * Handles hash routing (#N), swipe gestures, pinch zoom, double-tap zoom, localStorage persistence
 */

const TOTAL_PAGES = 360;
const STORAGE_KEY = 'berezne-book-last-page';
const SWIPE_THRESHOLD = 50;
const SWIPE_VERTICAL_LIMIT = 100;

/**
 * Parse page number from hash
 * @param {string} hash - Window location hash (e.g., '#42')
 * @returns {number} Page number (1-360), defaults to 1
 */
export function parseHash(hash) {
  const page = parseInt(hash.replace('#', ''), 10);
  if (isNaN(page) || page < 1 || page > TOTAL_PAGES) {
    return 1;
  }
  return page;
}

/**
 * Generate hash string from page number
 * @param {number} page - Page number
 * @returns {string} Hash string (e.g., '#5')
 */
export function updateHash(page) {
  const clampedPage = Math.max(1, Math.min(TOTAL_PAGES, page));
  return `#${clampedPage}`;
}

/**
 * Get current page from window.location.hash
 * @returns {number} Current page number
 */
export function getPageFromHash() {
  if (typeof window === 'undefined') return 1;
  return parseHash(window.location.hash);
}

/**
 * Navigate to specific page
 * @param {number} page - Target page number
 * @param {boolean} replace - Use replaceState (default true) to avoid history entries
 */
export function goToPage(page, replace = true) {
  const clampedPage = Math.max(1, Math.min(TOTAL_PAGES, page));
  const hash = updateHash(clampedPage);

  if (typeof window !== 'undefined') {
    if (replace) {
      history.replaceState(null, '', hash);
    } else {
      history.pushState(null, '', hash);
    }
    // Trigger hashchange event for listeners
    window.dispatchEvent(new HashChangeEvent('hashchange', {
      oldURL: window.location.href.replace(window.location.hash, ''),
      newURL: window.location.href
    }));
  }

  saveLastPage(clampedPage);
  return clampedPage;
}

/**
 * Go to next page
 * @returns {number} New page number
 */
export function nextPage() {
  const current = getPageFromHash();
  if (current < TOTAL_PAGES) {
    return goToPage(current + 1);
  }
  return current;
}

/**
 * Go to previous page
 * @returns {number} New page number
 */
export function prevPage() {
  const current = getPageFromHash();
  if (current > 1) {
    return goToPage(current - 1);
  }
  return current;
}

/**
 * Save last viewed page to localStorage
 * @param {number} page - Page number to save
 */
export function saveLastPage(page) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, page.toString());
  } catch (e) {
    // localStorage unavailable (private browsing, etc.)
  }
}

/**
 * Load last viewed page from localStorage
 * @returns {number} Last page number or 1
 */
export function loadLastPage() {
  if (typeof window === 'undefined') return 1;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const page = parseInt(saved, 10);
      if (!isNaN(page) && page >= 1 && page <= TOTAL_PAGES) {
        return page;
      }
    }
  } catch (e) {
    // localStorage unavailable
  }
  return 1;
}

/**
 * Initialize hash routing - sync with localStorage on first load
 * @returns {number} Initial page number
 */
export function initHashRouting() {
  if (typeof window === 'undefined') return 1;

  const hashPage = getPageFromHash();

  // If hash is empty or invalid, restore from localStorage
  if (hashPage === 1 && window.location.hash === '') {
    const savedPage = loadLastPage();
    if (savedPage > 1) {
      goToPage(savedPage);
      return savedPage;
    }
  }

  // If hash exists but is invalid, reset to 1
  if (window.location.hash && hashPage === 1 && window.location.hash !== '#1') {
    goToPage(1);
    return 1;
  }

  // Valid hash - save it
  if (hashPage > 1) {
    saveLastPage(hashPage);
  }

  return hashPage;
}

/**
 * BookReader class for managing the interactive book reader UI
 */
export class BookReader {
  constructor(options = {}) {
    this.totalPages = options.totalPages || TOTAL_PAGES;
    this.viewport = options.viewport;
    this.spread = options.spread;
    this.pageLeft = options.pageLeft;
    this.pageRight = options.pageRight;
    this.currentPageEl = options.currentPageEl;
    this.totalPagesEl = options.totalPagesEl;
    this.btnFirst = options.btnFirst;
    this.btnPrev = options.btnPrev;
    this.btnNext = options.btnNext;
    this.btnLast = options.btnLast;
    this.btnDownload = options.btnDownload;
    this.thumbnailsContainer = options.thumbnailsContainer;

    this.currentPage = 1;
    this.scale = 1;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.lastTapTime = 0;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.init();
  }

  init() {
    this.bindEvents();
    this.updateUI();
    this.createThumbnails();

    // Listen for hash changes
    window.addEventListener('hashchange', () => this.onHashChange());

    // Initialize from hash or localStorage
    this.currentPage = initHashRouting();
    this.goToPage(this.currentPage);
  }

  bindEvents() {
    // Navigation buttons
    if (this.btnFirst) this.btnFirst.addEventListener('click', () => this.goToPage(1));
    if (this.btnPrev) this.btnPrev.addEventListener('click', () => this.prevPage());
    if (this.btnNext) this.btnNext.addEventListener('click', () => this.nextPage());
    if (this.btnLast) this.btnLast.addEventListener('click', () => this.goToPage(this.totalPages));

    // Keyboard navigation
    document.addEventListener('keydown', (e) => this.onKeyDown(e));

    // Touch events for swipe
    if (this.viewport) this.viewport.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    if (this.viewport) this.viewport.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: true });

    // Mouse drag for desktop swipe simulation
    if (this.viewport) this.viewport.addEventListener('mousedown', (e) => this.onMouseDown(e));
    document.addEventListener('mousemove', (e) => this.onMouseMove(e));
    document.addEventListener('mouseup', () => this.onMouseUp());

    // Wheel for pinch zoom (with Ctrl)
    if (this.viewport) this.viewport.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });

    // Double-tap for zoom
    if (this.viewport) this.viewport.addEventListener('dblclick', (e) => this.onDoubleClick(e));

    // Download button
    if (this.btnDownload) this.btnDownload.addEventListener('click', () => this.downloadPDF());
  }

  onHashChange() {
    const page = getPageFromHash();
    if (page !== this.currentPage) {
      this.goToPage(page, false); // Don't replace state, hash already changed
    }
  }

  onKeyDown(e) {
    // Don't handle keys if user is typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        this.prevPage();
        break;
      case 'ArrowRight':
        e.preventDefault();
        this.nextPage();
        break;
      case 'Home':
        e.preventDefault();
        this.goToPage(1);
        break;
      case 'End':
        e.preventDefault();
        this.goToPage(this.totalPages);
        break;
    }
  }

  onTouchStart(e) {
    if (this.prefersReducedMotion) return;
    const touch = e.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
  }

  onTouchEnd(e) {
    if (this.prefersReducedMotion) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;

    // Horizontal swipe with minimal vertical movement
    if (Math.abs(deltaX) > SWIPE_THRESHOLD && Math.abs(deltaY) < SWIPE_VERTICAL_LIMIT) {
      if (deltaX > 0) {
        this.prevPage(); // Swipe right -> previous page
      } else {
        this.nextPage(); // Swipe left -> next page
      }
    }
  }

  onMouseDown(e) {
    if (this.prefersReducedMotion) return;
    if (e.button !== 0) return; // Left click only
    this.isDragging = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    e.preventDefault();
  }

  onMouseMove(e) {
    if (!this.isDragging) return;
    // Could add drag visual feedback here
  }

  onMouseUp() {
    if (!this.isDragging) return;
    this.isDragging = false;
    // Mouse drag swipe detection could be added here
  }

  onWheel(e) {
    // Pinch zoom simulation with Ctrl/Cmd + wheel
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      this.setScale(this.scale * zoomFactor);
    }
  }

  onDoubleClick(e) {
    if (this.prefersReducedMotion) return;
    const now = Date.now();
    if (now - this.lastTapTime < 300) {
      // Double-tap detected
      this.toggleZoom();
    }
    this.lastTapTime = now;
  }

  toggleZoom() {
    if (this.scale > 1) {
      this.setScale(1);
    } else {
      this.setScale(2);
    }
  }

  setScale(newScale) {
    this.scale = Math.max(0.5, Math.min(3, newScale));
    this.applyTransform();
  }

  applyTransform() {
    if (!this.spread) return;
    const pages = this.spread.querySelectorAll('.page-image');
    pages.forEach(img => {
      img.style.transform = `scale(${this.scale})`;
      img.style.transformOrigin = 'center top';
    });
  }

  goToPage(page) {
    const clampedPage = Math.max(1, Math.min(this.totalPages, page));
    this.currentPage = clampedPage;
    this.updatePages();
    this.updateUI();
    this.updateThumbnails();
    saveLastPage(clampedPage);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  updatePages() {
    // Book spreads: left page is even, right page is odd
    // Page 1 is right side (cover), pages 2-3 are spread, etc.
    let leftPage, rightPage;

    if (this.currentPage === 1) {
      leftPage = null; // No left page for cover
      rightPage = 1;
    } else if (this.currentPage % 2 === 0) {
      // Even page: left side of spread
      leftPage = this.currentPage;
      rightPage = this.currentPage + 1 <= this.totalPages ? this.currentPage + 1 : null;
    } else {
      // Odd page: right side of spread
      leftPage = this.currentPage - 1;
      rightPage = this.currentPage;
    }

    this.updatePageImage(this.pageLeft, leftPage);
    this.updatePageImage(this.pageRight, rightPage);
  }

  updatePageImage(pageEl, pageNum) {
    if (!pageEl) return;

    const img = pageEl.querySelector('.page-image');
    if (!img) return;

    if (pageNum && pageNum >= 1 && pageNum <= this.totalPages) {
      pageEl.style.display = 'block';
      pageEl.dataset.page = pageNum;
      // PDF images are 0-indexed in filename (-000.jpg = page 1)
      const imgIndex = pageNum - 1;
      img.src = `/pdf-images/-${imgIndex.toString().padStart(3, '0')}.jpg`;
      img.alt = `Сторінка ${pageNum}`;
    } else {
      pageEl.style.display = 'none';
      img.src = '';
      img.alt = '';
    }
  }

  updateUI() {
    if (this.currentPageEl) this.currentPageEl.textContent = this.currentPage;
    if (this.totalPagesEl) this.totalPagesEl.textContent = this.totalPages;

    // Update button states
    if (this.btnFirst) this.btnFirst.disabled = this.currentPage === 1;
    if (this.btnPrev) this.btnPrev.disabled = this.currentPage === 1;
    if (this.btnNext) this.btnNext.disabled = this.currentPage === this.totalPages;
    if (this.btnLast) this.btnLast.disabled = this.currentPage === this.totalPages;
  }

  createThumbnails() {
    if (!this.thumbnailsContainer) return;

    // Create thumbnail for each page
    for (let i = 1; i <= this.totalPages; i++) {
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'book-thumbnail';
      thumb.dataset.page = i;
      thumb.setAttribute('aria-label', `Перейти на сторінку ${i}`);
      thumb.innerHTML = `<img src="/pdf-images/-${(i-1).toString().padStart(3, '0')}.jpg" alt="" loading="lazy">`;
      thumb.addEventListener('click', () => this.goToPage(i));
      this.thumbnailsContainer.appendChild(thumb);
    }
  }

  updateThumbnails() {
    if (!this.thumbnailsContainer) return;

    const thumbs = this.thumbnailsContainer.querySelectorAll('.book-thumbnail');
    thumbs.forEach((thumb, index) => {
      const pageNum = index + 1;
      thumb.classList.toggle('active', pageNum === this.currentPage);
      thumb.setAttribute('aria-current', pageNum === this.currentPage ? 'true' : 'false');
    });

    // Scroll active thumbnail into view
    const activeThumb = this.thumbnailsContainer.querySelector('.book-thumbnail.active');
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: this.prefersReducedMotion ? 'auto' : 'smooth', inline: 'center' });
    }
  }

  downloadPDF() {
    // Navigate to the download endpoint
    const pdfUrl = this.btnDownload?.dataset?.pdfUrl || '/api/pdf/download';
    window.location.href = pdfUrl;
  }
}

/**
 * Initialize BookReader from DOM elements
 * @param {Object} elements - DOM element references
 * @returns {BookReader} BookReader instance
 */
export function createBookReader(elements) {
  return new BookReader(elements);
}