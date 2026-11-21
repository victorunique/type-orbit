import { calculateMetricsSnapshot } from './scoringEngine';

function printHelp(): void {
  console.log(`Usage: npx tsx src/engine/scoring/cli.ts [options]
Options:
  --lang <en|zh>       Language code (default: en)
  --chars <number>     Correct total characters (default: 250)
  --cjk <number>       Correct CJK characters (default: 0)
  --alnum <number>     Correct ASCII alphanumeric characters (default: 200)
  --errors <number>    Total errors (default: 2)
  --attempts <number>  Evaluated character attempts (default: 252)
  --duration-sec <num> Active duration in seconds (default: 60)
  --help               Show this help message`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    printHelp();
    return;
  }
  const getNum = (flag: string, fallback: number): number => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? Number(args[idx + 1]) : fallback;
  };
  const lang = args.includes('--lang') && args[args.indexOf('--lang') + 1] === 'zh' ? 'zh' : 'en';
  const chars = getNum('--chars', lang === 'zh' ? 120 : 250);
  const cjk = getNum('--cjk', lang === 'zh' ? 110 : 0);
  const alnum = getNum('--alnum', lang === 'zh' ? 10 : 200);
  const errors = getNum('--errors', 2);
  const attempts = getNum('--attempts', chars + errors);
  const durationSec = getNum('--duration-sec', 60);
  const snapshot = calculateMetricsSnapshot({
    language: lang,
    correctChars: chars,
    correctCjk: cjk,
    correctAlnum: alnum,
    firstAttemptCorrect: Math.max(0, chars - errors),
    evaluatedAttempts: attempts,
    activeDurationMs: durationSec * 1000,
    speedSamples: [],
  });
  console.log(JSON.stringify(snapshot, null, 2));
}

main();
