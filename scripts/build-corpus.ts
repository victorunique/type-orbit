import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  LanguageCode,
  Passage,
  PassageLengthBucket,
  PassageMetadata,
} from '@/types/schema';
import { buildEnglishPassages, type RawPassageSeed } from './corpusDataEn';
import { buildChinesePassages } from './corpusDataZh';

function slugifyCategory(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function estimateSeconds(language: LanguageCode, charCount: number): number {
  if (language === 'en') return Math.max(15, Math.round((charCount / 5 / 50) * 60));
  return Math.max(15, Math.round((charCount / 90) * 60));
}

function classifyLengthBucket(seconds: number): PassageLengthBucket {
  if (seconds <= 35) return 'quick';
  if (seconds <= 120) return 'short';
  if (seconds <= 300) return 'medium';
  return 'long';
}

function toPassage(seed: RawPassageSeed, language: LanguageCode, index: number): Passage {
  const content = seed.paragraphs.join('\n');
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 16);
  const estSec = estimateSeconds(language, content.length);
  const nowIso = '2026-11-21T00:00:00.000Z';
  return {
    id: `builtin-${language}-${String(index + 1).padStart(3, '0')}`,
    title: seed.title,
    language,
    category: seed.category,
    sourceType: 'built-in',
    source: seed.source,
    author: seed.author,
    difficulty: seed.difficulty,
    tags: seed.tags,
    characterCount: content.length,
    estimatedDurationSeconds: estSec,
    lengthBucket: classifyLengthBucket(estSec),
    contentVersion: 1,
    contentHash: hash,
    previewSnippet: content.slice(0, 110),
    content,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

function stripContent(p: Passage): PassageMetadata {
  const { content: _unused, ...meta } = p;
  void _unused;
  return meta;
}

function main(): void {
  const outDir = path.resolve(process.cwd(), 'public/content');
  fs.mkdirSync(outDir, { recursive: true });

  const enPassages = buildEnglishPassages().map((s, i) => toPassage(s, 'en', i));
  const zhPassages = buildChinesePassages().map((s, i) => toPassage(s, 'zh', i));
  const allPassages = [...enPassages, ...zhPassages];

  const grouped = new Map<string, Passage[]>();
  for (const p of allPassages) {
    const key = `${p.language}-${slugifyCategory(p.category)}`;
    const list = grouped.get(key) ?? [];
    list.push(p);
    grouped.set(key, list);
  }

  for (const [chunkKey, list] of grouped.entries()) {
    const filePath = path.join(outDir, `${chunkKey}.v1.json`);
    fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
  }

  const manifest = {
    version: 1,
    totalCount: allPassages.length,
    englishCount: enPassages.length,
    chineseCount: zhPassages.length,
    passages: allPassages.map(stripContent),
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(
    `Built corpus successfully: ${allPassages.length} passages (${enPassages.length} EN, ${zhPassages.length} ZH) across ${grouped.size} chunks.`,
  );
}

main();
