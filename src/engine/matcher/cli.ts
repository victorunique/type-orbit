import { applyCommit, createInitialMatchState, type MatchConfig } from './textMatcher';

function printHelp(): void {
  console.log(`Usage: npx tsx src/engine/matcher/cli.ts --target <text> --input <text> [options]
Options:
  --lang <en|zh>       Language code (default: en)
  --policy <strict|allow> Error policy (default: strict)
  --help               Show this help message`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.length === 0) {
    printHelp();
    return;
  }
  const getArg = (flag: string, fallback: string): string => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? (args[idx + 1] ?? fallback) : fallback;
  };
  const target = getArg('--target', 'Find your rhythm.');
  const input = getArg('--input', 'Find your rhythm.');
  const lang = getArg('--lang', 'en') === 'zh' ? 'zh' : 'en';
  const policy = getArg('--policy', 'strict') === 'allow' ? 'allow-mistakes' : 'correct-before-continue';
  const config: MatchConfig = {
    language: lang,
    errorPolicy: policy,
    caseSensitive: true,
    includePunctuation: true,
    normaliseSpaces: true,
    chinesePunctuationCompatible: lang === 'zh',
  };
  const init = createInitialMatchState(target, config);
  const res = applyCommit(init, input, config);
  console.log(JSON.stringify({
    cursorIndex: res.state.cursorIndex,
    errorBuffer: res.state.errorBuffer,
    newlyCorrectCount: res.newlyCorrectCount,
    newlyErrorsCount: res.newlyErrorsCount,
    isCompleted: res.isCompleted,
  }, null, 2));
}

main();
