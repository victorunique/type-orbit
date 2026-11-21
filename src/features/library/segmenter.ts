import type { LanguageCode, ReadingSegment } from '@/types/schema';

function splitIntoSentences(paragraph: string, language: LanguageCode): string[] {
  const regex =
    language === 'zh'
      ? /[^。！？!?]+[。！？!?]+[”’」』）】]?|[^。！？!?]+$/gu
      : /[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/gu;
  const matches = paragraph.match(regex);
  return matches ? matches.map((s) => s.trim()).filter(Boolean) : [paragraph.trim()];
}

function makeSegment(index: number, content: string): ReadingSegment {
  return { index, title: `Part ${index + 1}`, content, characterCount: content.length };
}

export function splitPassageIntoSegments(
  content: string,
  language: LanguageCode,
  targetCharsPerSegment?: number,
): ReadingSegment[] {
  const maxChars = targetCharsPerSegment ?? (language === 'zh' ? 280 : 600);
  const paragraphs = content.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const units = paragraphs.flatMap((p) => splitIntoSentences(p, language));
  const joiner = language === 'zh' ? '' : ' ';
  const segments: ReadingSegment[] = [];
  let buffer = '';

  for (const unit of units) {
    const candidate = buffer ? `${buffer}${joiner}${unit}` : unit;
    if (buffer && candidate.length > maxChars) {
      segments.push(makeSegment(segments.length, buffer));
      buffer = unit;
    } else {
      buffer = candidate;
    }
  }
  if (buffer) segments.push(makeSegment(segments.length, buffer));
  return segments;
}
