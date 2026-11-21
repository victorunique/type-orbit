import { describe, expect, it } from 'vitest';
import {
  cleanImportedText,
  detectLikelyLanguage,
  validateImportFile,
} from '@/features/library/textCleaner';
import { splitPassageIntoSegments } from '@/features/library/segmenter';

describe('TextCleaner & File Validation', () => {
  it('validates file extensions strictly at end of filename and exact 2MB boundary', () => {
    expect(validateImportFile('notes.txt', 2 * 1024 * 1024)).toEqual({ ok: true });
    expect(validateImportFile('guide.md', 100)).toEqual({ ok: true });
    expect(validateImportFile('README.MARKDOWN', 100)).toEqual({ ok: true });

    const spoofed = validateImportFile('notes.txt.exe', 100);
    expect(spoofed).toEqual({
      ok: false,
      code: 'UNSUPPORTED_FORMAT',
      message: 'This file format is not supported.',
    });

    const pdf = validateImportFile('book.pdf', 1024);
    expect(pdf.ok).toBe(false);
    if (!pdf.ok) expect(pdf.code).toBe('UNSUPPORTED_FORMAT');

    const overLimit = validateImportFile('huge.txt', 2 * 1024 * 1024 + 1);
    expect(overLimit).toEqual({
      ok: false,
      code: 'FILE_TOO_LARGE',
      message: 'File exceeds the 2 MB limit.',
    });
  });

  it('applies each cleaning option independently and preserves raw text when options are false', () => {
    const raw = '  # Heading\r\n> Quote\r\n![Alt](img.png) **bold** *em* `code` [link](https://x.io)\n\n\nline1\nline2   “hi” ‘yo’  ';
    const rawOnly = cleanImportedText(raw, {
      stripMarkdown: false,
      removeExtraSpaces: false,
      fixLineBreaks: false,
      trimEmptyLines: false,
      normalisePunctuation: false,
    });
    expect(rawOnly.startsWith('# Heading\n> Quote')).toBe(true);
    expect(rawOnly).toContain('**bold**');
    expect(rawOnly).toContain('“hi”');
    expect(rawOnly.endsWith('‘yo’')).toBe(true);

    const full = cleanImportedText(raw, {
      stripMarkdown: true,
      removeExtraSpaces: true,
      fixLineBreaks: true,
      trimEmptyLines: true,
      normalisePunctuation: true,
    });
    expect(full).toBe('Heading Quote Alt bold em code link\nline1 line2 "hi" \'yo\'');
  });

  it('strips fenced code blocks while keeping inner code', () => {
    const md = '```ts\nconst x = 1;\n```';
    const out = cleanImportedText(md, {
      stripMarkdown: true,
      removeExtraSpaces: false,
      fixLineBreaks: false,
      trimEmptyLines: false,
      normalisePunctuation: false,
    });
    expect(out).toBe('const x = 1;');
  });

  it('detects likely language across empty, boundary 0.2 ratio, and whitespace-heavy inputs', () => {
    expect(detectLikelyLanguage('   \n\t  ')).toBe('en');
    expect(detectLikelyLanguage('This is an English paragraph about typing.')).toBe('en');
    expect(detectLikelyLanguage('abcd中')).toBe('zh'); // 1 / 5 === 0.2 exact boundary
    expect(detectLikelyLanguage('abcde中')).toBe('en'); // 1 / 6 < 0.2
    expect(detectLikelyLanguage('a   b   c   d   中')).toBe('zh'); // whitespace stripped -> 1/5 = 0.2
  });
});

describe('PassageSegmenter', () => {
  it('splits English text with default and custom limits and numbers parts sequentially', () => {
    const longEn = Array.from(
      { length: 20 },
      (_, idx) => `Sentence number ${idx + 1} explores how steady typing rhythm improves accuracy.`,
    ).join(' ');
    const defaultSegs = splitPassageIntoSegments(longEn, 'en');
    expect(defaultSegs.length).toBeGreaterThan(1);
    expect(defaultSegs[0]?.index).toBe(0);
    expect(defaultSegs[0]?.title).toBe('Part 1');
    expect(defaultSegs[1]?.index).toBe(1);
    expect(defaultSegs[1]?.title).toBe('Part 2');
    expect(defaultSegs.every((s) => s.content.endsWith('.') && s.characterCount === s.content.length)).toBe(true);

    const short = splitPassageIntoSegments('Single short sentence without punctuation', 'en', 200);
    expect(short).toHaveLength(1);
    expect(short[0]?.content).toBe('Single short sentence without punctuation');
  });

  it('splits Chinese text across paragraphs and default 280-char threshold cleanly', () => {
    const longZh = Array.from(
      { length: 15 },
      (_, idx) => `第${idx + 1}句说明保持均匀的打字节奏能够显著提升中文输入准确率。`,
    ).join('');
    const segs = splitPassageIntoSegments(longZh, 'zh');
    expect(segs.length).toBeGreaterThan(1);
    expect(segs[0]?.content.endsWith('。')).toBe(true);
    expect(segs[0]?.content).not.toContain(' ');
  });
});
