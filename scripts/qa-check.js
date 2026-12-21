import fs from 'fs';
import { glob } from 'glob';

const mainPages = [
  '_site/index.html',
  '_site/memorial/index.html',
  '_site/book/index.html',
  '_site/about/index.html',
  '_site/download/index.html',
  '_site/404.html'
];

const requiredAssets = [
  '_site/assets/search.json',
  '_site/assets/js/vendor/minisearch.js',
  '_site/assets/css/main.css',
  '_site/_headers'
];

const issues = [];

// Check required built assets
for (const asset of requiredAssets) {
  if (!fs.existsSync(asset)) {
    issues.push(`MISSING ASSET: ${asset}`);
  }
}

// Collect pagination pages and defender pages
const memorialSubPages = glob.sync('_site/memorial/*/index.html').sort();
const paginationPages = memorialSubPages.filter(p => /\/memorial\/page-\d+\/index\.html$/.test(p));
const defenderPages = memorialSubPages.filter(p => !/\/memorial\/page-\d+\/index\.html$/.test(p));

const files = [...new Set([...mainPages, ...paginationPages, ...defenderPages])];

function stripHtmlTags(str) {
  return str.replace(/<[^>]*>/g, '').trim();
}

function getAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? '';
}

function checkPage(file) {
  if (!fs.existsSync(file)) {
    issues.push(`${file}: file missing`);
    return;
  }

  const content = fs.readFileSync(file, 'utf8');

  // Basic metadata and layout checks
  if (!/lang\s*=\s*"uk"/i.test(content)) {
    issues.push(`${file}: missing lang="uk"`);
  }

  const titleMatch = content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    issues.push(`${file}: missing or empty <title>`);
  }

  if (/<style[^>]*>\s*<\/style>/i.test(content)) {
    issues.push(`${file}: empty <style> tag`);
  }

  const h1Count = (content.match(/<h1(?:\s[^>]*)?>/gi) || []).length;
  if (h1Count !== 1) {
    issues.push(`${file}: expected exactly 1 <h1>, found ${h1Count}`);
  }

  if (content.includes('/content/defenders/')) {
    issues.push(`${file}: contains link to /content/defenders/`);
  }

  if (content.includes('bereznivshchyna-pamyataie.org')) {
    issues.push(`${file}: contains legacy domain bereznivshchyna-pamyataie.org`);
  }

  // Strip script/style blocks for DOM-ish static a11y checks
  const htmlOnly = content
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Check <img> without alt attribute
  const imgTags = htmlOnly.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/\balt\s*=/i.test(tag)) {
      issues.push(`${file}: <img> missing alt attribute: ${tag.slice(0, 80)}`);
    }
  }

  // Check empty/unlabeled <button>
  const buttonMatches = htmlOnly.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi);
  for (const m of buttonMatches) {
    const attrs = m[1];
    const inner = stripHtmlTags(m[2]);
    const hasLabel =
      inner.length > 0 ||
      Boolean(getAttr(attrs, 'aria-label')?.trim()) ||
      Boolean(getAttr(attrs, 'aria-labelledby')?.trim()) ||
      Boolean(getAttr(attrs, 'title')?.trim());
    if (!hasLabel) {
      issues.push(`${file}: unlabeled <button>: <button${attrs}>`);
    }
  }

  // Collect <label for="..."> IDs
  const labelForIds = new Set();
  for (const m of htmlOnly.matchAll(/<label\b([^>]*)>/gi)) {
    const forId = getAttr(m[1], 'for');
    if (forId) labelForIds.add(forId);
  }

  // Check unlabeled <input>
  const inputTags = htmlOnly.match(/<input\b[^>]*>/gi) || [];
  for (const tag of inputTags) {
    const type = (getAttr(tag, 'type') || 'text').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
    const id = getAttr(tag, 'id');
    const hasLabel =
      (id && labelForIds.has(id)) ||
      Boolean(getAttr(tag, 'aria-label')?.trim()) ||
      Boolean(getAttr(tag, 'aria-labelledby')?.trim()) ||
      Boolean(getAttr(tag, 'title')?.trim());
    if (!hasLabel) {
      issues.push(`${file}: unlabeled <input>: ${tag.slice(0, 80)}`);
    }
  }

  // Check duplicate IDs on the same page
  const idCounts = new Map();
  for (const m of htmlOnly.matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const id = m[1] ?? m[2];
    idCounts.set(id, (idCounts.get(id) || 0) + 1);
  }
  for (const [id, count] of idCounts.entries()) {
    if (count > 1) {
      issues.push(`${file}: duplicate id="${id}" (${count}x)`);
    }
  }
}

files.forEach(checkPage);

console.log(
  `QA checked ${files.length} pages (${mainPages.length} main, ${paginationPages.length} pagination, ${defenderPages.length} defender) and ${requiredAssets.length} required assets.`
);

if (issues.length > 0) {
  console.error(`QA issues found (${issues.length}):`);
  issues.forEach(i => console.error(`  - ${i}`));
  process.exitCode = 1;
} else {
  console.log('QA check passed: no issues found.');
}
