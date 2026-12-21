#!/usr/bin/env node
/**
 * Debug script to see text lines on problematic ATO pages
 */

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.min.mjs';

function extractTextLinesByColumn(textContent, pageWidth = 595) {
  const items = textContent.items
    .filter(item => item.str && item.str.trim().length > 0)
    .map(item => ({
      str: item.str.trim(),
      y: item.transform ? item.transform[5] : 0,
      x: item.transform ? item.transform[4] : 0,
      fontSize: item.transform ? Math.abs(item.transform[0]) : 12
    }));

  const columnBoundary = pageWidth / 2;

  const leftItems = items.filter(item => item.x < columnBoundary);
  const rightItems = items.filter(item => item.x >= columnBoundary);

  function processColumn(columnItems) {
    columnItems.sort((a, b) => {
      const yDiff = b.y - a.y;
      if (Math.abs(yDiff) > 3) return yDiff;
      return a.x - b.x;
    });

    const lines = [];
    let currentLine = [];
    let currentY = null;

    for (const item of columnItems) {
      if (currentY === null || Math.abs(item.y - currentY) <= 3) {
        currentLine.push(item);
        currentY = item.y;
      } else {
        if (currentLine.length > 0) {
          currentLine.sort((a, b) => a.x - b.x);
          lines.push({
            y: currentY,
            text: currentLine.map(i => i.str).join(' ')
          });
        }
        currentLine = [item];
        currentY = item.y;
      }
    }
    if (currentLine.length > 0) {
      currentLine.sort((a, b) => a.x - b.x);
      lines.push({
        y: currentY,
        text: currentLine.map(i => i.str).join(' ')
      });
    }

    lines.sort((a, b) => b.y - a.y);
    return lines;
  }

  return {
    left: processColumn(leftItems),
    right: processColumn(rightItems)
  };
}

function isAllUppercase(str) {
  const upperUkrainian = /^[А-ЯЇІЄҐ\s'-]+$/;
  return upperUkrainian.test(str.trim()) && str.trim().length > 1;
}

async function debugPages() {
  const pdfPath = '1.pdf';
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(fs.readFileSync(pdfPath)) }).promise;

  // Check pages 8-20 (ATO section)
  const pagesToCheck = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  for (const pageNum of pagesToCheck) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const columns = extractTextLinesByColumn(textContent);

    console.log(`\n========== PAGE ${pageNum} ==========`);
    console.log(`LEFT column (${columns.left.length} lines):`);
    columns.left.forEach((line, idx) => {
      const marker = isAllUppercase(line.text) ? ' >>> UPPERCASE <<<' : '';
      console.log(`  [${idx}] y=${line.y.toFixed(1)}: "${line.text}"${marker}`);
    });

    console.log(`\nRIGHT column (${columns.right.length} lines):`);
    columns.right.forEach((line, idx) => {
      const marker = isAllUppercase(line.text) ? ' >>> UPPERCASE <<<' : '';
      console.log(`  [${idx}] y=${line.y.toFixed(1)}: "${line.text}"${marker}`);
    });
  }
}

debugPages().catch(console.error);