#!/usr/bin/env node
/**
 * LUMEN_03 Phase 0 Gate: i18n key parity check across ru / uk / en
 * Run: node scripts/check-i18n.mjs
 */
import fs from 'node:fs';

const src = fs.readFileSync('src/i18n/translations.ts', 'utf8');

function extractKeys(blockName) {
  const re = new RegExp(`const ${blockName}[^=]*=\\s*\\{([\\s\\S]*?)\\n\\};`);
  const match = src.match(re);
  if (!match) throw new Error(`Block ${blockName} not found`);
  const body = match[1];
  const keys = [];
  for (const line of body.split('\n')) {
    const m = line.match(/^\s{2}([a-zA-Z0-9_]+)\s*:/);
    if (m) keys.push(m[1]);
  }
  return new Set(keys);
}

const ru = extractKeys('RU');
const uk = extractKeys('UK');
const en = extractKeys('EN');

let errors = 0;
for (const [name, set] of [
  ['UK', uk],
  ['EN', en],
]) {
  for (const k of ru) {
    if (!set.has(k)) {
      console.error(`Missing key in ${name}: ${k}`);
      errors++;
    }
  }
  for (const k of set) {
    if (!ru.has(k)) {
      console.error(`Extra key in ${name} not in RU: ${k}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`FAIL: ${errors} i18n parity error(s).`);
  process.exit(1);
}
console.log(`PASS: i18n parity verified (${ru.size} keys in ru, uk, en).`);
