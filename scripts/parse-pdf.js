#!/usr/bin/env node
/**
 * PDF Parser for "Під покровом вічності" book
 * Extracts structured defender data from PDF text
 * Handles two-column layout per page and multi-page biographies
 */

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import path from 'path';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.min.mjs';

// Known hromadas
const HROMADAS = ['Березнівська', 'Малинська', 'Соснівська'];

// Common abbreviations that should NOT be treated as surnames
const EXCLUDED_ABBREVIATIONS = new Set([
  'АТО', 'ЗСУ', 'ООС', 'НАТО', 'ООН', 'ЄС', 'МВС', 'СБУ', 'ГУР',
  'ВВ', 'НГ', 'ДСНС', 'ДАІ', 'МОУ', 'ВПК', 'РНБО', 'ПТН', 'ДПА',
  'КП', 'КНП', 'ОБЛРАДА', 'МІСЬКРАДА', 'СЕЛРАДА', 'СМТРАДА',
  'ТЕРОБОРОНА', 'ТРО', 'ОСББ', 'ЖЕК', 'ДЕЗ', 'РЕМ', 'БЮДЖЕТ',
  'ПОДАТКИ', 'ЗЕМЛЯ', 'КАДАСТР', 'НОТАРІУС', 'РЕЄСТР', 'ДІЯ',
  'ДІЯ.ПІДПИС', 'БАНКІД', 'ПРИВАТ24', 'МОНО', 'ОЩАД', 'УКРГАЗБАНК',
  'ПУМБ', 'РАЙФФАЙЗЕН', 'АЛЬФА', 'ОТП', 'КРЕДО', 'УНІВЕРСАЛ',
  'ФОЗИ', 'ПФУ', 'ДФС', 'ДПС', 'ГПС', 'МЧС', 'ДСНСУ', 'УДП',
  'СІЗО', 'КОЛОНІЯ', 'ПРОКУРАТУРА', 'СУД', 'ПОЛІЦІЯ', 'НАЦПОЛІЦІЯ',
  'ДЕРЖАВНА', 'ПРИКОРДОННА', 'СЛУЖБА', 'МІГРАЦІЯ', 'ЦНАП', 'АДМ',
  'МІНІСТЕРСТВО', 'ДЕРЖКОМ', 'АГЕНТСТВО', 'КОМІТЕТ', 'КОМІСІЯ',
  'РАДА', 'ПАРЛАМЕНТ', 'ВЕРХОВНА', 'ПРЕЗИДЕНТ', 'ПРЕМЄР', 'УРЯД',
  'БТР', 'БТРА', 'БТРАБ', 'ВВО', 'ППО', 'ОПК', 'ПВО', 'РВІА',
  // Running header words (pages 339-360)
  'БЕРЕЗНІВСЬКА', 'МАЛИНСЬКА', 'СОСНІВСЬКА', 'ГРОМАДИ', 'РІВНЕНСЬКОЇ', 'ОБЛАСТІ'
]);

// Ukrainian prepositions that should NOT be treated as surnames
const EXCLUDED_PREPOSITIONS = new Set([
  'ПІД', 'НАД', 'ЗА', 'ПРИ', 'БІЛЯ', 'ВІД', 'ДЛЯ', 'ДО', 'У', 'В', 'НА', 'З', 'ІЗ', 'ЗІ',
  'ПО', 'ПРО', 'ЧЕРЕЗ', 'МІЖ', 'СЕРЕД', 'ОКОЛО', 'БЕЗ', 'КРІМ', 'ОПІР', 'ВНУТРИ',
  'ПЕРЕД', 'ПІСЛЯ', 'ПІДЧАС', 'НЕВЖИВ', 'ВХОДЬ', 'ВИХІД', 'ЗБОКУ', 'ДОВКОЛА',
  'ПОД', 'НАД', 'ПЕРЕДНІ', 'ЗАДНІ', 'БОЧНІ', 'ВЕРХНІ', 'НИЖНІ'
]);

// Date pattern: (DD.MM.YYYY – DD.MM.YYYY) or (DD.MM.YYYY - DD.MM.YYYY)
const DATE_PATTERN = /\((\d{2}\.\d{2}\.\d{4})\s*[–-]\s*(\d{2}\.\d{2}\.\d{4})\)/;

function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[‐‑‒–—―]/g, '-')
    .replace(/[""]/g, '"')
    .replace(/['']/g, "'")
    .trim();
}

function parseDateRange(text) {
  const match = text.match(DATE_PATTERN);
  if (!match) return null;
  return {
    birthDate: match[1],
    deathDate: match[2]
  };
}

function isAllUppercase(str) {
  const upperUkrainian = /^[А-ЯЇІЄҐ\s'-]+$/;
  return upperUkrainian.test(str.trim()) && str.trim().length > 1;
}

function isTitleCase(str) {
  const titleCasePattern = /^[А-ЯЇІЄҐ][а-яїієґ']+(?:\s+[А-ЯЇІЄҐ][а-яїієґ']+)*$/;
  return titleCasePattern.test(str.trim());
}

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

function extractRank(text) {
  const rankKeywords = [
    'солдат', 'старший солдат', 'сержант', 'старший сержант', 'головний сержант',
    'старшина', 'прапорщик', 'мічман', 'лейтенант', 'старший лейтенант',
    'капітан', 'майор', 'підполковник', 'полковник', 'генерал',
    'командир', 'водій', 'кулеметник', 'гранатометник', 'снайпер',
    'розвідник', 'медик', 'телефоніст', 'радіст', 'кінолог',
    'прикордонник'
  ];

  // Rank is typically mentioned in the FIRST few sentences of the biography
  // Look at first 500 characters / first 5 sentences
  const earlyText = text.substring(0, 500);
  const sentences = earlyText.split(/[.!?]/);

  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    for (const rank of rankKeywords) {
      if (lowerSentence.includes(rank.toLowerCase())) {
        return sentence.trim();
      }
    }
  }

  // Fallback: search wider but prefer shortest match
  const lowerText = text.toLowerCase();
  let bestMatch = null;
  let bestLength = Infinity;
  for (const rank of rankKeywords) {
    if (lowerText.includes(rank.toLowerCase())) {
      const allSentences = text.split(/[.!?]/);
      for (const sentence of allSentences) {
        if (sentence.toLowerCase().includes(rank.toLowerCase()) && sentence.trim().length < bestLength) {
          bestMatch = sentence.trim();
          bestLength = sentence.trim().length;
        }
      }
    }
  }
  return bestMatch;
}

function extractLocality(text) {
  const localityPatterns = [
    /с\.\s*([А-ЯЇІЄҐ][а-яїієґ'-]+)/g,
    /м\.\s*([А-ЯЇІЄҐ][а-яїієґ'-]+)/g,
    /смт\s+([А-ЯЇІЄҐ][а-яїієґ'-]+)/g,
    /місто\s+([А-ЯЇІЄҐ][а-яїієґ'-]+)/gi,
    /село\s+([А-ЯЇІЄҐ][а-яїієґ'-]+)/gi,
  ];

  // Look in first 1000 characters of biography for birthplace
  // Birthplace is typically mentioned early
  const earlyText = text.substring(0, 1000);

  const matches = [];
  for (const pattern of localityPatterns) {
    for (const match of earlyText.matchAll(pattern)) {
      matches.push(match[1]);
    }
  }

  if (matches.length > 0) {
    return matches[0]; // Return FIRST match, not last
  }

  // Fallback: search entire text but return first match
  for (const pattern of localityPatterns) {
    for (const match of text.matchAll(pattern)) {
      return match[1];
    }
  }
  return null;
}

function extractHromada(text) {
  for (const hromada of HROMADAS) {
    if (text.includes(hromada)) {
      return hromada;
    }
  }
  return null;
}

function extractAwards(text) {
  const awards = [];
  const awardPatterns = [
    /орден[аом]?\s*[«"]([^»"]+)[»"]/gi,
    /медал[ьйя]\s*[«"]([^»"]+)[»"]/gi,
    /відзнак[аи]\s*[«"]([^»"]+)[»"]/gi,
    /нагрудний знак\s*[«"]([^»"]+)[»"]/gi,
    /звання\s*[«"]([^»"]+)[»"]/gi,
    /Почесний громадянин\s+([^.,]+)/gi,
  ];

  for (const pattern of awardPatterns) {
    const matches = [...text.matchAll(pattern)];
    for (const match of matches) {
      awards.push(match[1].trim());
    }
  }
  return [...new Set(awards)];
}

function extractBurialPlace(text) {
  const patterns = [
    /похован[иао]?\s+(?:у|в)\s+([^.]+)/i,
    /похоронен[иао]?\s+(?:у|в)\s+([^.]+)/i,
  ];

  // Burial place typically mentioned at the END of biography
  // Search last 2000 characters
  const lateText = text.slice(-2000);

  for (const pattern of patterns) {
    const match = lateText.match(pattern);
    if (match) {
      return match[1].trim().replace(/[.]$/, '');
    }
  }

  // Fallback: search entire text
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1].trim().replace(/[.]$/, '');
    }
  }
  return null;
}

function isPageHeader(text) {
  return text.match(/^ПІД ПОКРОВОМ ВІЧНОСТІ/) ||
         text.match(/^БЕРЕЗНІВСЬКА,/) ||
         text.match(/^\d+$/) ||
         text === '*' ||
         text === '* * *' ||
         text.match(/^ПОЛЕГЛІ/);
}

function findDefenderHeader(lines, startIdx = 0, debugPrefix = '', options = {}) {
  const { preferUppercaseSurname = false } = options;
  // Strategy for ATO section:
  // 1. First check first ~20 lines for a full name (Surname GivenName Patronymic) - can be embedded in sentence
  // 2. If found, look for date within next ~30 lines
  // 3. If not found, fall back to: find uppercase surname + date, then find name parts (searching both before and after)
  //
  // ATO Even pages (8,10,12,14,16,18,20): Left column - Full name early (possibly embedded), uppercase surname embedded later
  // ATO Odd pages (9,11,13,15,17): Right column - Full name at TOP
  // Full-scale war: Both columns - Title Case name at TOP of each column

  // Helper: Check if a string looks like a genitive case (not nominative full name)
  function isGenitiveCase(str) {
    // Feminine genitive: ends with -а, -ої, -еї, -ї
    // Masculine genitive: ends with -а, -у, -я
    // But nominative patronymics end with -ович, -евіч, -івна, -ївна
    return /(?:а|ої|еї|ї|у|я)$/i.test(str.trim().split(/\s+/).pop()) &&
           !/(?:ович|евіч|івна|ївна)$/i.test(str.trim());
  }

  // Helper: Extract full name from text, even if embedded
  // Handles both "Surname GivenName Patronymic" and "GivenName Patronymic Surname" formats
  function extractFullNameFromText(text) {
    // Pattern 1: Surname GivenName Patronymic (standard format)
    // Surname and GivenName are Title Case, Patronymic ends with -ович/-евіч/-івна/-ївна
    // Use lookbehind/lookahead instead of \b for Cyrillic compatibility
    const pattern1 = /(?:^|[\s\(\)\[\]{}.,;:!?—\-–'"«»])([А-ЯЇІЄҐ][а-яїієґ']+)\s+([А-ЯЇІЄҐ][а-яїієґ']+)\s+([А-ЯЇІЄҐ][а-яїієґ']*(?:ович|евіч|івна|ївна))(?=[\s\(\)\[\]{}.,;:!?—\-–'"«»]|$)/;
    let match = text.match(pattern1);
    if (match) {
      return {
        surname: match[1],
        givenName: match[2],
        patronymic: match[3]
      };
    }

    // Pattern 2: GivenName Patronymic Surname (reversed format, common in sentences)
    // e.g., "Руслан Аркадійович Мукомелець"
    const pattern2 = /(?:^|[\s\(\)\[\]{}.,;:!?—\-–'"«»])([А-ЯЇІЄҐ][а-яїієґ']+)\s+([А-ЯЇІЄҐ][а-яїієґ']*(?:ович|евіч|івна|ївна))\s+([А-ЯЇІЄҐ][а-яїієґ']+)(?=[\s\(\)\[\]{}.,;:!?—\-–'"«»]|$)/;
    match = text.match(pattern2);
    if (match) {
      // The surname is the third group in this pattern
      return {
        surname: match[3],
        givenName: match[1],
        patronymic: match[2]
      };
    }

    return null;
  }

  // Strategy 1: Look for full name (Surname GivenName Patronymic) in first 20 lines
  // Can be on a clean line OR embedded in a sentence
  // Collect ALL candidates and pick the one with minimum distance to date
  // Skip Strategy 1 if preferUppercaseSurname is true (ATO even pages LEFT column)
  const candidates = [];
  if (!preferUppercaseSurname) {
    for (let j = startIdx; j < Math.min(lines.length, startIdx + 20); j++) {
    const line = lines[j].text.trim();

    // Skip page headers
    if (isPageHeader(line)) continue;

    // Try to extract full name from this line
    const nameData = extractFullNameFromText(line);
    if (nameData) {
      // Verify surname is not a preposition or abbreviation
      if (EXCLUDED_PREPOSITIONS.has(nameData.surname.toUpperCase()) ||
          EXCLUDED_ABBREVIATIONS.has(nameData.surname.toUpperCase())) {
        continue;
      }

      // Look for date in next 30 lines
      let dateMatch = null;
      let dateLineIdx = -1;
      for (let k = j + 1; k < Math.min(lines.length, j + 30); k++) {
        const dateLine = lines[k].text.trim();
        if (parseDateRange(dateLine)) {
          dateMatch = parseDateRange(dateLine);
          dateLineIdx = k;
          break;
        }
      }

      if (dateMatch) {
        candidates.push({
          nameData,
          dateMatch,
          dateLineIdx,
          distance: dateLineIdx - j
        });
      }
    }
  }

  // Pick candidate with MINIMUM distance to date (closest name to date)
  // This handles ATO even pages where defender header is at bottom near date
  if (candidates.length > 0) {
    candidates.sort((a, b) => a.distance - b.distance);
    const best = candidates[0];
    if (debugPrefix) {
      console.log(`${debugPrefix} Found header (strategy 1): ${best.nameData.surname} ${best.nameData.givenName} ${best.nameData.patronymic} (${best.dateMatch.birthDate} – ${best.dateMatch.deathDate}) at lines ${best.dateLineIdx - best.distance}-${best.dateLineIdx}, distance=${best.distance}`);
    }
    return {
      surname: best.nameData.surname,
      givenName: best.nameData.givenName,
      patronymic: best.nameData.patronymic,
      birthDate: best.dateMatch.birthDate,
      deathDate: best.dateMatch.deathDate,
      headerLineIdx: best.dateLineIdx - best.distance,
      dateLineIdx: best.dateLineIdx,
      nextLineIdx: best.dateLineIdx + 1
    };
  }
  }

  // Strategy 2: Find uppercase surname (possibly embedded) followed by date, then find name
  // This handles cases where Title Case name is not cleanly at top
  // Search the ENTIRE column for uppercase surname + date pattern (not just first 50 lines)
  for (let j = startIdx; j < lines.length; j++) {
    const line = lines[j].text.trim();

    // Find uppercase surname - MUST be at word boundary
    const upperSurnameMatch = line.match(/(?:^|[\s\(\)\[\]{}.,;:!?—\-–'"«»])([А-ЯЇІЄҐ]{3,})(?=[\s\(\)\[\]{}.,;:!?—\-–'"«»]|$)/);
    if (!upperSurnameMatch) continue;

    const upperSurname = upperSurnameMatch[1];

    // Skip known abbreviations AND prepositions
    if (EXCLUDED_ABBREVIATIONS.has(upperSurname) || EXCLUDED_PREPOSITIONS.has(upperSurname)) {
      continue;
    }

    const titleSurname = upperSurname.charAt(0) + upperSurname.slice(1).toLowerCase();

    // Find date in the next ~30 lines after uppercase surname (extended from 25)
    let dateMatch = null;
    let dateLineIdx = -1;
    for (let k = j + 1; k < Math.min(lines.length, j + 30); k++) {
      const dateLine = lines[k].text.trim();
      if (parseDateRange(dateLine)) {
        dateMatch = parseDateRange(dateLine);
        dateLineIdx = k;
        break;
      }
    }
    if (!dateMatch) continue;

    // Now find givenName and patronymic - search in THREE places:
    // A) Between start of column and uppercase surname line (name comes BEFORE uppercase surname)
    // B) Between uppercase surname and date (name comes AFTER uppercase surname)
    // C) On the same line as the date
    let givenName = '';
    let patronymic = '';
    let nameLineIdx = -1;

    // Strategy 2a: Search BEFORE uppercase surname (in first 20 lines) for embedded full name
    // This handles pages 12, 14, 18, 20 where full name is at top but embedded
    for (let k = startIdx; k < j; k++) {
      const candidateLine = lines[k].text.trim();
      if (isPageHeader(candidateLine)) continue;

      const nameData = extractFullNameFromText(candidateLine);
      if (nameData && nameData.surname.toLowerCase() === titleSurname.toLowerCase()) {
        givenName = nameData.givenName;
        patronymic = nameData.patronymic;
        nameLineIdx = k;
        break;
      }
    }

    // Strategy 2b: Search AFTER uppercase surname but before date for clean "GivenName Patronymic"
    if (!givenName || !patronymic) {
      for (let k = j + 1; k < dateLineIdx; k++) {
        const candidateLine = lines[k].text.trim();
        if (isTitleCase(candidateLine)) {
          const parts = candidateLine.split(/\s+/);
          if (parts.length >= 2) {
            const lastPart = parts[parts.length - 1];
            const looksLikePatronymic = /ович$|евіч$|івна$|ївна$|ич$|на$/.test(lastPart);
            if (looksLikePatronymic || parts.length === 2) {
              givenName = parts[0];
              patronymic = parts.slice(1).join(' ');
              nameLineIdx = k;
              break;
            }
          } else if (parts.length === 1) {
            const nextLineIdx = k + 1;
            if (nextLineIdx < dateLineIdx) {
              const nextCandidate = lines[nextLineIdx].text.trim();
              if (isTitleCase(nextCandidate) && nextCandidate.split(/\s+/).length === 1) {
                const looksLikePatronymic2 = /ович$|евіч$|івна$|ївна$|ич$|на$/.test(nextCandidate);
                if (looksLikePatronymic2) {
                  givenName = parts[0];
                  patronymic = nextCandidate;
                  nameLineIdx = k;
                  break;
                }
              }
            }
          }
        }
      }
    }

    // Strategy 2c: Search in combined text between column start and date for embedded name parts
    if (!givenName || !patronymic) {
      let combinedText = '';
      for (let k = startIdx; k <= dateLineIdx; k++) {
        combinedText += ' ' + lines[k].text.trim();
      }

      // Look for GivenName Patronymic pattern
      const namePattern = /\b([А-ЯЇІЄҐ][а-яїієґ']+)\s+([А-ЯЇІЄҐ][а-яїієґ']*(?:ович|евіч|івна|ївна|ич|на))\b/;
      const nameMatch = combinedText.match(namePattern);
      if (nameMatch) {
        // The pattern matches GivenName Patronymic, but we need to verify this is the right person
        // Check if the GivenName appears near the uppercase surname we found
        // For now, use the match if we have no better option
        givenName = nameMatch[1];
        patronymic = nameMatch[2];
        nameLineIdx = j;
        if (debugPrefix) {
          console.log(`${debugPrefix} Found name in combined text: ${givenName} ${patronymic}`);
        }
      }
    }

    // Strategy 2d: Check if name parts are on the same line as the date
    if (!givenName || !patronymic) {
      const dateLine = lines[dateLineIdx].text.trim();
      const beforeDate = dateLine.substring(0, dateLine.indexOf('(')).trim();
      if (beforeDate) {
        const parts = beforeDate.split(/\s+/);
        if (parts.length >= 2) {
          const lastPart = parts[parts.length - 1];
          const looksLikePatronymic = /ович$|евіч$|івна$|ївна$|ич$|на$/.test(lastPart);
          if (looksLikePatronymic) {
            givenName = parts[0];
            patronymic = parts.slice(1).join(' ');
            nameLineIdx = dateLineIdx;
          }
        }
      }
    }

    if (!givenName || !patronymic) continue;

    const surname = titleSurname;

    if (debugPrefix) {
      console.log(`${debugPrefix} Found header (strategy 2): ${surname} ${givenName} ${patronymic} (${dateMatch.birthDate} – ${dateMatch.deathDate}) at lines ${j}-${dateLineIdx}, name at ${nameLineIdx}`);
    }

    return {
      surname,
      givenName,
      patronymic,
      birthDate: dateMatch.birthDate,
      deathDate: dateMatch.deathDate,
      headerLineIdx: j,
      dateLineIdx,
      nextLineIdx: dateLineIdx + 1
    };
  }
  return null;
}

async function parsePDF(pdfPath) {
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(fs.readFileSync(pdfPath)) }).promise;
  const numPages = pdf.numPages;
  console.log(`Total pages: ${numPages}`);

  const pageData = [];
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const columns = extractTextLinesByColumn(textContent);
    pageData.push({
      pageNum,
      columns
    });
    if (pageNum % 50 === 0) console.log(`Processed ${pageNum} pages...`);
  }

  const allDefenders = [];
  let currentDefender = null;
  let biographyParts = [];

  const isATOSection = (pageNum) => pageNum >= 6 && pageNum <= 20;
  const isFullScaleWarSection = (pageNum) => pageNum >= 22;

  for (let i = 0; i < pageData.length; i++) {
    const page = pageData[i];
    const pageNum = page.pageNum;
    const { left, right } = page.columns;

    if (isATOSection(pageNum)) {
      // ATO section: specific pattern
      // Page 6: section header only
      // Even pages (8,10,12,14,16,18,20): defender in LEFT column
      // Odd pages (9,11,13,15,17): defender in RIGHT column
      // Page 7, 19: continuations/transition
      // Note: In ATO, defender headers are embedded in the MIDDLE of column text

      let defenderFound = false;
      let defenderColumn = null;

      if (pageNum === 6 || pageNum === 19) {
        // Section header or transition - no new defender
        console.log(`Page ${pageNum}: ATO section header/transition, skipping`);
      } else if (pageNum % 2 === 0) {
        // Even page: check LEFT column (search entire column)
        // ATO even pages: defender header has UPPERCASE surname embedded in middle of column
        // Skip Strategy 1 (Title Case name at top), use Strategy 2 (uppercase surname + date)
        console.log(`Page ${pageNum} (even): Checking LEFT column for defender header`);
        const header = findDefenderHeader(left, 0, `Page ${pageNum} LEFT`, { preferUppercaseSurname: true });
        if (header) {
          defenderFound = true;
          defenderColumn = 'left';
          header.column = 'left';
        } else {
          console.log(`Page ${pageNum} LEFT: No defender header found. Lines: ${left.length}`);
        }
      } else {
        // Odd page (7,9,11,13,15,17): check RIGHT column (search entire column)
        console.log(`Page ${pageNum} (odd): Checking RIGHT column for defender header`);
        const header = findDefenderHeader(right, 0, `Page ${pageNum} RIGHT`);
        if (header) {
          defenderFound = true;
          defenderColumn = 'right';
          header.column = 'right';
        } else {
          console.log(`Page ${pageNum} RIGHT: No defender header found. Lines: ${right.length}`);
        }
      }

      if (defenderFound) {
        // Save previous defender
        if (currentDefender) {
          currentDefender.biography = cleanText(biographyParts.join(' '));
          currentDefender.pageEnd = pageNum - 1;
          currentDefender.rank = extractRank(currentDefender.biography);
          currentDefender.hromada = extractHromada(currentDefender.biography);
          currentDefender.awards = extractAwards(currentDefender.biography);
          currentDefender.burialPlace = extractBurialPlace(currentDefender.biography);
          if (!currentDefender.locality) {
            currentDefender.locality = extractLocality(currentDefender.biography);
          }
          allDefenders.push(currentDefender);
        }

        // Start new defender
        currentDefender = {
          surname: defenderColumn === 'left' ? left[defenderColumn === 'left' ? 0 : 0].text : '',
          givenName: '',
          patronymic: '',
          pageStart: pageNum,
          pageEnd: pageNum,
          column: defenderColumn,
          birthDate: '',
          deathDate: '',
          locality: null,
          biography: ''
        };
        // We'll fill in the details from the header
        const headerOptions = (defenderColumn === 'left' && pageNum % 2 === 0) ? { preferUppercaseSurname: true } : {};
        const header = defenderColumn === 'left' ? findDefenderHeader(left, 0, '', headerOptions) : findDefenderHeader(right);
        if (header) {
          currentDefender.surname = header.surname;
          currentDefender.givenName = header.givenName;
          currentDefender.patronymic = header.patronymic;
          currentDefender.birthDate = header.birthDate;
          currentDefender.deathDate = header.deathDate;
        }

        biographyParts = [];

        // Collect biography from lines after date on this page
        const targetColumn = defenderColumn === 'left' ? left : right;
        const headerObj = defenderColumn === 'left' ? findDefenderHeader(left, 0, '', headerOptions) : findDefenderHeader(right);
        if (headerObj) {
          for (let k = headerObj.dateLineIdx + 1; k < targetColumn.length; k++) {
            const bioLine = targetColumn[k].text.trim();
            if (!isPageHeader(bioLine)) {
              biographyParts.push(bioLine);
            }
          }
        }

        // For ATO, the facing page (next page) has continuation in opposite column
        // But we'll collect it on the next iteration

      } else if (currentDefender) {
        // No new defender on this page - continue collecting biography
        // For ATO, biography continues on the facing page in the OPPOSITE column
        const continuationColumn = currentDefender.column === 'left' ? right : left;
        for (const line of continuationColumn) {
          const text = line.text.trim();
          if (!isPageHeader(text)) {
            biographyParts.push(text);
          }
        }
      }

    } else if (isFullScaleWarSection(pageNum)) {
      // Full-scale war section: defenders in BOTH columns on each page
      // Process left column first
      const leftHeader = findDefenderHeader(left);
      if (leftHeader) {
        if (currentDefender) {
          currentDefender.biography = cleanText(biographyParts.join(' '));
          currentDefender.pageEnd = pageNum - 1;
          currentDefender.rank = extractRank(currentDefender.biography);
          currentDefender.hromada = extractHromada(currentDefender.biography);
          currentDefender.awards = extractAwards(currentDefender.biography);
          currentDefender.burialPlace = extractBurialPlace(currentDefender.biography);
          if (!currentDefender.locality) {
            currentDefender.locality = extractLocality(currentDefender.biography);
          }
          allDefenders.push(currentDefender);
        }

        currentDefender = {
          surname: leftHeader.surname,
          givenName: leftHeader.givenName,
          patronymic: leftHeader.patronymic,
          pageStart: pageNum,
          pageEnd: pageNum,
          column: 'left',
          birthDate: leftHeader.birthDate,
          deathDate: leftHeader.deathDate,
          locality: null,
          biography: ''
        };

        biographyParts = [];
        for (let k = leftHeader.dateLineIdx + 1; k < left.length; k++) {
          const bioLine = left[k].text.trim();
          if (!isPageHeader(bioLine)) {
            biographyParts.push(bioLine);
          }
        }
      }

      // Process right column
      const rightHeader = findDefenderHeader(right);
      if (rightHeader) {
        if (currentDefender && currentDefender.column !== 'right') {
          currentDefender.biography = cleanText(biographyParts.join(' '));
          currentDefender.pageEnd = pageNum - 1;
          currentDefender.rank = extractRank(currentDefender.biography);
          currentDefender.hromada = extractHromada(currentDefender.biography);
          currentDefender.awards = extractAwards(currentDefender.biography);
          currentDefender.burialPlace = extractBurialPlace(currentDefender.biography);
          if (!currentDefender.locality) {
            currentDefender.locality = extractLocality(currentDefender.biography);
          }
          allDefenders.push(currentDefender);
        }

        currentDefender = {
          surname: rightHeader.surname,
          givenName: rightHeader.givenName,
          patronymic: rightHeader.patronymic,
          pageStart: pageNum,
          pageEnd: pageNum,
          column: 'right',
          birthDate: rightHeader.birthDate,
          deathDate: rightHeader.deathDate,
          locality: null,
          biography: ''
        };

        biographyParts = [];
        for (let k = rightHeader.dateLineIdx + 1; k < right.length; k++) {
          const bioLine = right[k].text.trim();
          if (!isPageHeader(bioLine)) {
            biographyParts.push(bioLine);
          }
        }
      }

      // Continue biography for current defender from both columns
      if (currentDefender) {
        if (currentDefender.column === 'left') {
          // For left column defender, add right column text as continuation
          for (const line of right) {
            const text = line.text.trim();
            if (!isPageHeader(text)) {
              // Skip if it looks like the next defender's header
              if (!isAllUpperCase(text) || text.length < 3) {
                biographyParts.push(text);
              }
            }
          }
        } else {
          // For right column defender, add left column text that comes after
          for (const line of left) {
            const text = line.text.trim();
            if (!isPageHeader(text)) {
              if (!isAllUpperCase(text) || text.length < 3) {
                biographyParts.push(text);
              }
            }
          }
        }
      }
    }
  }

  // Don't forget the last defender
  if (currentDefender) {
    currentDefender.biography = cleanText(biographyParts.join(' '));
    currentDefender.pageEnd = pageData[pageData.length - 1].pageNum;
    currentDefender.rank = extractRank(currentDefender.biography);
    currentDefender.hromada = extractHromada(currentDefender.biography);
    currentDefender.awards = extractAwards(currentDefender.biography);
    currentDefender.burialPlace = extractBurialPlace(currentDefender.biography);
    if (!currentDefender.locality) {
      currentDefender.locality = extractLocality(currentDefender.biography);
    }
    allDefenders.push(currentDefender);
  }

  return allDefenders;
}

function isAllUpperCase(str) {
  const upperUkrainian = /^[А-ЯЇІЄҐ\s'-]+$/;
  return upperUkrainian.test(str.trim()) && str.trim().length > 2;
}

function generateSlug(defender) {
  const translitMap = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'h', 'ґ': 'g', 'д': 'd', 'е': 'e', 'є': 'ye',
    'ж': 'zh', 'з': 'z', 'и': 'y', 'і': 'i', 'ї': 'yi', 'й': 'y', 'к': 'k', 'л': 'l',
    'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ь': '',
    'ю': 'yu', 'я': 'ya'
  };

  const translit = (str) => str.toLowerCase()
    .split('')
    .map(ch => translitMap[ch] || ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const parts = [defender.surname, defender.givenName, defender.patronymic]
    .filter(Boolean)
    .map(translit);
  return parts.join('-');
}

function generateMarkdown(defender, slug) {
  const birthDate = defender.birthDate ? defender.birthDate.replace(/\./g, '-') : '';
  const deathDate = defender.deathDate ? defender.deathDate.replace(/\./g, '-') : '';

  let md = `---\n`;
  md += `surname: "${defender.surname}"\n`;
  md += `givenName: "${defender.givenName}"\n`;
  md += `patronymic: "${defender.patronymic}"\n`;
  if (birthDate) md += `birthDate: "${birthDate}"\n`;
  if (deathDate) md += `deathDate: "${deathDate}"\n`;
  if (defender.locality) md += `locality: "${defender.locality}"\n`;
  if (defender.hromada) md += `hromada: "${defender.hromada}"\n`;
  if (defender.rank) md += `rank: "${defender.rank.replace(/"/g, '\\"')}"\n`;
  if (defender.awards.length > 0) md += `awards: [${defender.awards.map(a => `"${a.replace(/"/g, '\\"')}"`).join(', ')}]\n`;
  if (defender.burialPlace) md += `burialPlace: "${defender.burialPlace.replace(/"/g, '\\"')}"\n`;
  md += `bookPageStart: ${defender.pageStart}\n`;
  md += `bookPageEnd: ${defender.pageEnd}\n`;
  md += `slug: "${slug}"\n`;
  md += `---\n\n`;
  md += `${defender.biography}\n`;

  return md;
}

async function main() {
  const pdfPath = '1.pdf';
  console.log('Parsing PDF...');

  const defenders = await parsePDF(pdfPath);
  console.log(`Found ${defenders.length} defenders`);

  // Generate slugs for all defenders
  for (const defender of defenders) {
    defender.slug = generateSlug(defender);
  }

  // Generate markdown files
  const outputDir = 'src/content/defenders';
  fs.mkdirSync(outputDir, { recursive: true });

  for (const defender of defenders) {
    const markdown = generateMarkdown(defender, defender.slug);
    const filePath = path.join(outputDir, `${defender.slug}.md`);
    fs.writeFileSync(filePath, markdown);
  }

  console.log(`Generated ${defenders.length} markdown files in ${outputDir}`);

  // Save JSON for validation (now with slugs)
  fs.writeFileSync('defenders.json', JSON.stringify(defenders, null, 2));
  console.log('Saved defenders.json for validation');

  // Print all defenders for verification
  console.log('\nAll defenders:');
  defenders.forEach((d, i) => {
    console.log(`${i+1}. ${d.surname} ${d.givenName} ${d.patronymic} (${d.birthDate} – ${d.deathDate}) - page ${d.pageStart}-${d.pageEnd} ${d.column}`);
    if (d.rank) console.log(`   Rank: ${d.rank.substring(0, 80)}...`);
    if (d.locality) console.log(`   Locality: ${d.locality}`);
    if (d.hromada) console.log(`   Hromada: ${d.hromada}`);
    if (d.awards.length) console.log(`   Awards: ${d.awards.join(', ')}`);
    if (d.burialPlace) console.log(`   Burial: ${d.burialPlace}`);
  });

  const atoDefenders = defenders.filter(d => d.pageStart >= 6 && d.pageStart <= 20);
  console.log(`\nATO section (pages 6-20): ${atoDefenders.length} defenders`);
  atoDefenders.forEach((d, i) => {
    console.log(`${i+1}. ${d.surname} ${d.givenName} ${d.patronymic} (${d.birthDate} – ${d.deathDate}) - page ${d.pageStart}-${d.pageEnd} ${d.column}`);
  });

  const fullScaleDefenders = defenders.filter(d => d.pageStart >= 22);
  console.log(`\nFull-scale war section (pages 22+): ${fullScaleDefenders.length} defenders`);
}

main().catch(console.error);