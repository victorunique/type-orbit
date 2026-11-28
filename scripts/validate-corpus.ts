import fs from 'node:fs';
import path from 'node:path';
import type { LanguageCode, Passage, PassageLengthBucket, PassageMetadata } from '@/types/schema';

interface CorpusManifest {
  readonly version: number;
  readonly totalCount: number;
  readonly englishCount: number;
  readonly chineseCount: number;
  readonly passages: readonly PassageMetadata[];
}

const REQUIRED_BUCKETS: readonly PassageLengthBucket[] = ['quick', 'short', 'medium', 'long'];

function validatePassageMetadata(passages: readonly PassageMetadata[]): void {
  const ids = new Set<string>();
  const titles = new Set<string>();
  const hashes = new Set<string>();

  for (const item of passages) {
    if (ids.has(item.id)) throw new Error(`Duplicate passage ID: ${item.id}`);
    if (titles.has(`${item.language}:${item.title}`)) throw new Error(`Duplicate title: ${item.title}`);
    if (hashes.has(item.contentHash)) throw new Error(`Duplicate contentHash for ${item.id}: ${item.title}`);
    if (!item.source.trim() || !item.author.trim()) {
      throw new Error(`Passage ${item.id} missing authoritative source or author.`);
    }
    ids.add(item.id);
    titles.add(`${item.language}:${item.title}`);
    hashes.add(item.contentHash);
  }
}

function validateBucketCoverage(passages: readonly PassageMetadata[], language: LanguageCode): void {
  const counts = new Map<PassageLengthBucket, number>();
  for (const item of passages) {
    if (item.language === language) {
      counts.set(item.lengthBucket, (counts.get(item.lengthBucket) ?? 0) + 1);
    }
  }
  for (const bucket of REQUIRED_BUCKETS) {
    if ((counts.get(bucket) ?? 0) === 0) {
      throw new Error(`Language ${language} is missing passages for lengthBucket "${bucket}".`);
    }
  }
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
  validatePassageMetadata(manifest.passages);
  validateBucketCoverage(manifest.passages, 'en');
  validateBucketCoverage(manifest.passages, 'zh');

  const chunkFiles = fs.readdirSync(contentDir).filter((f) => f.endsWith('.v1.json'));
  let chunkTotal = 0;
  for (const file of chunkFiles) {
    const items = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8')) as Passage[];
    chunkTotal += items.length;
  }
  if (chunkTotal !== manifest.totalCount) {
    throw new Error(`Chunk passage total (${chunkTotal}) does not match manifest (${manifest.totalCount}).`);
  }
  console.log(
    `Corpus validation passed: ${manifest.totalCount} passages (${manifest.englishCount} EN, ${manifest.chineseCount} ZH) across ${chunkFiles.length} chunks.`,
  );
}

main();
