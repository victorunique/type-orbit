import { cleanImportedText, detectLikelyLanguage } from './textCleaner';
import { splitPassageIntoSegments } from './segmenter';

function printHelp(): void {
  console.log(`Usage: npx tsx src/features/library/cli.ts --text <text> [options]
Options:
  --strip-md           Strip Markdown syntax
  --max-chars <number> Max characters per segment
  --help               Show this help message`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.length === 0) {
    printHelp();
    return;
  }
  const idx = args.indexOf('--text');
  const raw = idx >= 0 && args[idx + 1] ? (args[idx + 1] ?? '') : '';
  const cleaned = cleanImportedText(raw, {
    stripMarkdown: args.includes('--strip-md'),
    removeExtraSpaces: true,
    fixLineBreaks: true,
    trimEmptyLines: true,
    normalisePunctuation: true,
  });
  const lang = detectLikelyLanguage(cleaned);
  const maxIdx = args.indexOf('--max-chars');
  const maxChars = maxIdx >= 0 && args[maxIdx + 1] ? Number(args[maxIdx + 1]) : undefined;
  const segments = splitPassageIntoSegments(cleaned, lang, maxChars);
  console.log(JSON.stringify({ language: lang, cleaned, segments }, null, 2));
}

main();
