import type { LanguageCode } from '@/types/schema';

export type ImportValidationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: 'UNSUPPORTED_FORMAT' | 'FILE_TOO_LARGE' | 'EMPTY_TEXT'; readonly message: string };

export interface TextCleanOptions {
  readonly stripMarkdown: boolean;
  readonly removeExtraSpaces: boolean;
  readonly fixLineBreaks: boolean;
  readonly trimEmptyLines: boolean;
  readonly normalisePunctuation: boolean;
}

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXT = /\.(txt|md|markdown)$/i;
const CJK_CHAR_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/gu;

export function validateImportFile(fileName: string, sizeBytes: number): ImportValidationResult {
  if (!ALLOWED_EXT.test(fileName)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_FORMAT',
      message: 'This file format is not supported.',
    };
  }
  if (sizeBytes > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      code: 'FILE_TOO_LARGE',
      message: 'File exceeds the 2 MB limit.',
    };
  }
  return { ok: true };
}

function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?|```/g, ''))
    .replace(/^[ \t]*#{1,6}\s+/gm, '')
    .replace(/^[ \t]*>\s?/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`([^`]+)`/g, '$1');
}

export function cleanImportedText(raw: string, options: TextCleanOptions): string {
  let out = raw.replace(/\r\n?/g, '\n');
  if (options.stripMarkdown) out = stripMarkdownSyntax(out);
  if (options.fixLineBreaks) out = out.replace(/([^\n.!?。！？])\n([^\n])/g, '$1 $2');
  if (options.trimEmptyLines) out = out.replace(/\n{2,}/g, '\n');
  if (options.removeExtraSpaces) out = out.replace(/[ \t]{2,}/g, ' ');
  if (options.normalisePunctuation) {
    out = out.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  }
  return out.trim();
}

export function detectLikelyLanguage(text: string): LanguageCode {
  const trimmed = text.replace(/\s+/g, '');
  if (trimmed.length === 0) return 'en';
  const cjkMatches = trimmed.match(CJK_CHAR_REGEX);
  const cjkRatio = (cjkMatches?.length ?? 0) / trimmed.length;
  return cjkRatio >= 0.2 ? 'zh' : 'en';
}
