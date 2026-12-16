import {readFileSync} from 'node:fs';

const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/template-manifest.mjs <zipinfo list>');
const entries = readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean);
const root = 'peelward-ui/';
const files = new Set();
for (const entry of entries) {
  if (!entry.startsWith(root) || entry.includes('\\') || entry.includes('\u0000'))
    throw new Error(`Invalid template archive entry: ${entry}`);
  const relative = entry.slice(root.length);
  const bits = relative.split('/');
  if (bits.some(part => ['.', '..', '.git', 'node_modules', 'dist', 'artifacts', 'coverage'].includes(part)) ||
      bits.some(part => /^\.env($|\.)|\.(p12|pem|key|tgz)$/i.test(part))) {
    throw new Error(`Unexpected generated or sensitive entry: ${entry}`);
  }
  if (relative && !entry.endsWith('/')) {
    if (files.has(relative)) throw new Error(`Duplicate template entry: ${entry}`);
    files.add(relative);
  }
}
const required = [
  'README.md', 'LICENSE', 'TEMPLATE.md', 'CONTRIBUTING.md',
  'SECURITY.md', 'CODE_OF_CONDUCT.md', 'package.json', 'package-lock.json',
  'index.html', 'studio.css', '.github/workflows/quality.yml', '.github/workflows/pages.yml',
  'docs/ARCHITECTURE.md', 'docs/INTEGRATION.md', 'docs/ACCESSIBILITY.md',
];
for (const item of required) {
  if (!files.has(item)) throw new Error(`Missing starter file: ${item}`);
}
const components = [...files].filter(p => /^components\/[^/]+\/package\.json$/.test(p)).sort();
if (components.length !== 10) throw new Error(`Expected ten standalone packages; found ${components.length}`);
for (const manifest of components) {
  const prefix = manifest.slice(0, -'package.json'.length);
  for (const entry of ['index.js', 'index.d.ts', 'README.md', 'LICENSE', 'demo.html']) {
    if (!files.has(prefix + entry)) throw new Error(`Missing component file: ${prefix + entry}`);
  }
}
console.log(`Verified ${files.size} files, including ${components.length} standalone components and starter documentation.`);
