import path from 'path';
import { slugifyCjk } from './lib/slug';
import { ensureDir, exitIfExists, extPair, isoDateStamp, writeContentFile, yamlDoubleQuoted } from './lib/content-file';

const args = process.argv.slice(2);
const useMd = args.includes('--md');

const positional: string[] = [];
let sourceArg = '';
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--md') continue;
  if (arg.startsWith('--source=')) {
    sourceArg = arg.slice('--source='.length);
    continue;
  }
  if (arg === '--source') {
    sourceArg = args[i + 1] ?? '';
    i += 1;
    continue;
  }
  if (arg.startsWith('--')) continue;
  positional.push(arg);
}
const titleArg = positional[0];

if (!titleArg) {
  console.error('Usage: bun run new-note "Note Title" [--md] [--source series-slug/post-slug]');
  process.exit(1);
}
if (sourceArg && !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(sourceArg)) {
  console.error('source must look like series-slug/post-slug or posts/post-slug');
  process.exit(1);
}

const slug = slugifyCjk(titleArg);

const dateStr = isoDateStamp();
const { ext, altExt } = extPair(useMd);

const notesDir = path.join(process.cwd(), 'content', 'notes');
const targetPath = path.join(notesDir, `${slug}${ext}`);
const altPath = path.join(notesDir, `${slug}${altExt}`);

exitIfExists(targetPath, 'note');
exitIfExists(altPath, 'note');

ensureDir(notesDir);

const sourceLine = sourceArg ? `source: "${sourceArg}"\n` : '';
const content = `---
title: "${yamlDoubleQuoted(titleArg)}"
date: "${dateStr}"
tags: []
aliases: []
${sourceLine}---

`;

writeContentFile(targetPath, content, 'note');
