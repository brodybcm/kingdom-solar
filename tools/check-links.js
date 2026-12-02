'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

const idCache = new Map();
function getIds(file) {
  if (idCache.has(file)) return idCache.get(file);
  const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ids = new Set();
  for (const m of content.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(m[1]);
  }
  idCache.set(file, ids);
  return ids;
}

let broken = 0;

for (const file of htmlFiles) {
  const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const m of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = m[1].trim();
    if (!raw || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;

    const [pathPart, fragPart] = raw.split('#');
    const cleanPath = (pathPart || '').split('?')[0];

    if (!cleanPath) {
      if (fragPart && !getIds(file).has(fragPart)) {
        console.error(`BROKEN FRAGMENT: ${file} -> #${fragPart}`);
        broken++;
      }
      continue;
    }

    const diskPath = path.join(ROOT, cleanPath);
    if (!fs.existsSync(diskPath)) {
      console.error(`MISSING TARGET: ${file} -> ${raw}`);
      broken++;
      continue;
    }

    if (fragPart && cleanPath.endsWith('.html')) {
      if (!getIds(cleanPath).has(fragPart)) {
        console.error(`BROKEN FRAGMENT: ${file} -> ${cleanPath}#${fragPart}`);
        broken++;
      }
    }
  }
}

console.log(`Checked ${htmlFiles.length} HTML files: ${broken} broken`);
if (broken > 0) process.exit(1);
