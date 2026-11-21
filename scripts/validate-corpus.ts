import fs from 'node:fs';
import path from 'node:path';
import type { Passage, PassageMetadata } from '@/types/schema';

interface CorpusManifest {
  readonly version: number;
  readonly totalCount: number;
  readonly englishCount: number;
  readonly chineseCount: number;
  readonly passages: readonly PassageMetadata[];
}

function main(): void {
  const contentDir = path.resolve(process.cwd(), 'public/content');
  const manifestPath = path.join(contentDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Missing public/content/manifest.json. Run npm run corpus:build first.');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as CorpusManifest;
  if (manifest.totalCount < 200 || manifest.totalCount > 300) {
    throw new Error(`Corpus size ${manifest.totalCount} out of PRD range (200-300).`);
  }
  const ids = new Set<string>();
  for (const item of manifest.passages) {
    if (ids.has(item.id)) throw new Error(`Duplicate passage ID: ${item.id}`);
    ids.add(item.id);
    if (!item.source.trim() || !item.author.trim()) {
      throw new Error(`Passage ${item.id} missing authoritative source or author.`);
    }
  }
  const chunkFiles = fs.readdirSync(contentDir).filter((f) => f.endsWith('.v1.json'));
  let chunkTotal = 0;
  for (const file of chunkFiles) {
    const items = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8')) as Passage[];
    chunkTotal += items.length;
  }
  if (chunkTotal !== manifest.totalCount) {
    throw new Error(`Chunk passage total (${chunkTotal}) does not match manifest (${manifest.totalCount}).`);
  }
  console.log(`Corpus validation passed: ${manifest.totalCount} passages across ${chunkFiles.length} chunks.`);
}

main();
