/**
 * Search Index Builder
 * Builds MiniSearch index from defenders data with diacritic folding
 */

import MiniSearch from 'minisearch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Diacritic folding for Ukrainian characters
 * Maps: і→и, ї→и, є→е, ґ→г (preserving case)
 * @param {string} text - Input text
 * @returns {string} Text with diacritics folded
 */
export function diacriticFold(text) {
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
 * @param {string} text - Text to tokenize
 * @returns {string[]} Array of tokens
 */
function tokenize(text) {
  if (!text) return [];
  const folded = diacriticFold(text.toLowerCase());
  // Split on non-word characters (keeping Ukrainian letters)
  return folded.split(/[^\p{L}\p{N}]+/u).filter(t => t.length > 0);
}

/**
 * Load defenders from markdown files (same as Eleventy collection)
 * @param {string} contentDir - Path to defenders content directory
 * @returns {Array<Object>} Array of defender objects
 */
function loadDefendersFromFiles(contentDir) {
  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  const defenders = [];

  for (const file of files) {
    const filePath = path.join(contentDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const { data } = matter(content);

    // Generate slug from filename (same as Eleventy)
    const slug = file.replace(/\.md$/, '');

    // Build defender object with all needed fields
    defenders.push({
      slug,
      surname: data.surname || '',
      givenName: data.givenName || '',
      patronymic: data.patronymic || '',
      name: [data.surname, data.givenName, data.patronymic].filter(Boolean).join(' '),
      rank: data.rank || '',
      locality: data.locality || '',
      hromada: data.hromada || '',
      birthDate: data.birthDate || '',
      deathDate: data.deathDate || '',
      awards: data.awards || [],
      burialPlace: data.burialPlace || '',
      bookPageStart: data.bookPageStart || null,
      bookPageEnd: data.bookPageEnd || null,
      photo: data.photo || '',
      body: data.body || data.biography || ''
    });
  }

  return defenders;
}

/**
 * Build search index from defenders array
 * @param {Array<Object>} defenders - Array of defender objects
 * @returns {MiniSearch} MiniSearch index instance
 */
export function buildIndex(defenders) {
  const miniSearch = new MiniSearch({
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
  });

  // Add all defenders to the index
  if (defenders && defenders.length > 0) {
    miniSearch.addAll(defenders);
  }

  return miniSearch;
}

/**
 * Build search index from defenders content files and save to output files
 * @param {Object} options - Options object
 * @param {string} options.contentDir - Path to defenders content directory
 * @param {string} options.outputPath - Path to save search.json (production)
 * @param {string} options.devOutputPath - Path to save search.json (development)
 * @param {string} options.defendersJsonPath - Optional path to save defenders.json
 */
export async function buildSearchIndex(options = {}) {
  const {
    contentDir = path.resolve(__dirname, '../src/content/defenders'),
    outputPath = path.resolve(__dirname, '../_site/assets/search.json'),
    devOutputPath = path.resolve(__dirname, '../src/assets/search.json'),
    defendersJsonPath = path.resolve(__dirname, '../defenders.json')
  } = options;

  // Load defenders from markdown files
  const defendersData = loadDefendersFromFiles(contentDir);

  // Optionally save defenders.json for other uses
  if (defendersJsonPath) {
    fs.writeFileSync(defendersJsonPath, JSON.stringify(defendersData, null, 2));
    console.log(`Defenders data written to ${defendersJsonPath} (${defendersData.length} records)`);
  }

  // Build index
  const index = buildIndex(defendersData);

  // Serialize index to JSON
  const indexJSON = JSON.stringify(index.toJSON());

  // Ensure output directories exist
  const outputDir = path.dirname(outputPath);
  const devOutputDir = path.dirname(devOutputPath);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  if (!fs.existsSync(devOutputDir)) {
    fs.mkdirSync(devOutputDir, { recursive: true });
  }

  // Write production index
  fs.writeFileSync(outputPath, indexJSON);
  console.log(`Search index written to ${outputPath} (${(indexJSON.length / 1024).toFixed(1)} KB)`);

  // Write development index
  fs.writeFileSync(devOutputPath, indexJSON);
  console.log(`Search index written to ${devOutputPath} (${(indexJSON.length / 1024).toFixed(1)} KB)`);

  return index;
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  await buildSearchIndex();
}