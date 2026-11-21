import type { LanguageCode, Passage, PassageCategory, PassageMetadata } from '@/types/schema';
import { getCustomPassages } from '@/storage/db';

interface CorpusManifest {
  readonly version: number;
  readonly totalCount: number;
  readonly passages: readonly PassageMetadata[];
}

let cachedManifest: CorpusManifest | null = null;
const chunkCache = new Map<string, readonly Passage[]>();

function slugifyCategory(category: PassageCategory): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function loadBuiltInManifest(): Promise<readonly PassageMetadata[]> {
  if (!cachedManifest) {
    const res = await fetch('/content/manifest.json');
    if (!res.ok) throw new Error(`Failed to load library manifest (${res.status}).`);
    cachedManifest = (await res.json()) as CorpusManifest;
  }
  return cachedManifest.passages;
}

export async function loadCategoryChunk(
  language: LanguageCode,
  category: PassageCategory,
): Promise<readonly Passage[]> {
  const key = `${language}-${slugifyCategory(category)}`;
  const cached = chunkCache.get(key);
  if (cached) return cached;
  const res = await fetch(`/content/${key}.v1.json`);
  if (!res.ok) throw new Error(`Failed to load content chunk ${key}.`);
  const list = (await res.json()) as Passage[];
  chunkCache.set(key, list);
  return list;
}

export async function loadPassageById(id: string): Promise<Passage | null> {
  const custom = await getCustomPassages();
  const foundCustom = custom.find((p) => p.id === id);
  if (foundCustom) return foundCustom;

  const manifest = await loadBuiltInManifest();
  const meta = manifest.find((m) => m.id === id);
  if (!meta) return null;
  const chunk = await loadCategoryChunk(meta.language, meta.category);
  return chunk.find((p) => p.id === id) ?? null;
}

export async function getRandomPassageForLanguage(
  language: LanguageCode,
  excludeIds: readonly string[] = [],
): Promise<Passage> {
  const manifest = await loadBuiltInManifest();
  const pool = manifest.filter((m) => m.language === language && !excludeIds.includes(m.id));
  const target = pool[Math.floor(Math.random() * pool.length)] ?? manifest.find((m) => m.language === language);
  if (!target) throw new Error(`No passages available for language: ${language}`);
  const loaded = await loadPassageById(target.id);
  if (!loaded) throw new Error(`Unable to load passage ${target.id}`);
  return loaded;
}
