#!/usr/bin/env node
/**
 * Debug PDF text extraction
 */

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.min.mjs';

async function debugPDF(pdfPath) {
  const data = fs.readFileSync(pdfPath);
  const uint8 = new Uint8Array(data);
  const pdf = await pdfjsLib.getDocument({ data: uint8 }).promise;
  const numPages = pdf.numPages;
  console.log(`Total pages: ${numPages}`);

  // Check first 20 pages for text content
  for (let i = 1; i <= 20; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Show raw items
    console.log(`\n=== PAGE ${i} ===`);
    console.log(`Items: ${textContent.items.length}`);

    // Show first 30 items with their properties
    for (let j = 0; j < Math.min(30, textContent.items.length); j++) {
      const item = textContent.items[j];
      console.log(`  [${j}] str="${item.str}" transform=[${item.transform?.join(',')}]`);
    }

    // Show joined text
    const text = textContent.items.map(item => item.str).join(' ');
    console.log(`  Joined: ${text.substring(0, 500)}...`);
  }
}

debugPDF('1.pdf').catch(console.error);