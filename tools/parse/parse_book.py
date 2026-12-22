#!/usr/bin/env python3
"""
Parse the memorial book PDF to extract structured defender data.
Uses pdftotext with -bbox-layout to preserve column structure.
"""

import subprocess
import xml.etree.ElementTree as ET
import re
import json
import sys
from pathlib import Path

PDF_PATH = Path("/home/daniel-s/site/1.pdf")
OUTPUT_DIR = Path("/home/daniel-s/site/tools/parse/output")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

def parse_page(page_num):
    """Parse a single page with pdftotext -bbox-layout"""
    result = subprocess.run([
        "pdftotext", "-bbox-layout", "-f", str(page_num), "-l", str(page_num),
        str(PDF_PATH), "-"
    ], capture_output=True, text=True)

    if result.returncode != 0:
        print(f"Error parsing page {page_num}: {result.stderr}")
        return None

    return result.stdout

def parse_xml_to_blocks(xml_text):
    """Parse pdftotext XML output into text blocks with coordinates"""
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError as e:
        print(f"XML parse error: {e}")
        return []

    blocks = []
    for page in root.findall('.//page'):
        page_num = int(page.get('number', 0))
        for block in page.findall('.//block'):
            x_min = float(block.get('xMin', 0))
            y_min = float(block.get('yMin', 0))
            x_max = float(block.get('xMax', 0))
            y_max = float(block.get('yMax', 0))

            # Collect all text in this block
            texts = []
            for line in block.findall('.//line'):
                for word in line.findall('.//word'):
                    texts.append(word.text or '')

            full_text = ' '.join(texts).strip()
            if full_text:
                blocks.append({
                    'page': page_num,
                    'x_min': x_min,
                    'y_min': y_min,
                    'x_max': x_max,
                    'y_max': y_max,
                    'text': full_text
                })

    return blocks

def classify_block(block, page_width=652):
    """Classify block as header, card (left column), body (right column), or other"""
    x_min = block['x_min']
    y_min = block['y_min']
    x_max = block['x_max']

    # Header: top of page
    if y_min < 50:
        return 'header'
    
    # Card: left column (x up to ~270)
    if x_max <= 275:
        return 'card'
    
    # Body: right column (x >= 275)
    if x_min >= 275:
        return 'body'
    
    return 'other'

def extract_card_info(blocks):
    """Extract defender info from card blocks"""
    card_blocks = [b for b in blocks if classify_block(b) == 'card']
    if not card_blocks:
        return None
    
    # Combine all card text
    card_text = ' '.join(b['text'] for b in card_blocks)
    
    # Look for surname (first word in caps), dates pattern, location
    date_pattern = r'\((\d{2}\.\d{2}\.\d{4})\s*[–-]\s*(\d{2}\.\d{2}\.\d{4})\)'
    date_match = re.search(date_pattern, card_text)
    
    # Look for name pattern: CAPS_WORD CAPS_WORD CAPS_WORD
    name_pattern = r'^([А-ЯІЇЄ]+)\s+([А-ЯІЇЄ][а-яіїє]+)\s+([А-ЯІЇЄ][а-яіїє]+)'
    
    return {
        'card_text': card_text,
        'dates': date_match.groups() if date_match else None
    }

def main():
    all_blocks = []
    
    # Parse pages 6-346 (where defenders are)
    for page in range(6, 347):
        if page % 50 == 0:
            print(f"Parsing page {page}...")
        
        xml = parse_page(page)
        if xml:
            blocks = parse_xml_to_blocks(xml)
            all_blocks.extend(blocks)
    
    # Save raw blocks
    with open(OUTPUT_DIR / 'all_blocks.json', 'w', encoding='utf-8') as f:
        json.dump(all_blocks, f, ensure_ascii=False, indent=2)
    
    # Classify and analyze
    card_pages = set()
    body_pages = set()
    
    for block in all_blocks:
        cls = classify_block(block)
        if cls == 'card':
            card_pages.add(block['page'])
        elif cls == 'body':
            body_pages.add(block['page'])
    
    print(f"\nPages with cards: {len(card_pages)}")
    print(f"Pages with body: {len(body_pages)}")
    print(f"Card pages: {sorted(card_pages)[:20]}...")
    
    # Extract card info for each card page
    defenders = []
    for page in sorted(card_pages):
        page_blocks = [b for b in all_blocks if b['page'] == page]
        info = extract_card_info(page_blocks)
        if info:
            info['page'] = page
            defenders.append(info)
    
    with open(OUTPUT_DIR / 'defenders_from_pdf.json', 'w', encoding='utf-8') as f:
        json.dump(defenders, f, ensure_ascii=False, indent=2)
    
    print(f"\nExtracted {len(defenders)} defenders from PDF")
    for d in defenders[:5]:
        print(f"  Page {d['page']}: {d['card_text'][:100]}...")

if __name__ == '__main__':
    main()
