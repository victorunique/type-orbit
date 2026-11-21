import { createInitialChaseState, stepChaseState } from './chaseRules';
import type { DifficultyLevel } from '@/types/schema';

function printHelp(): void {
  console.log(`Usage: npx tsx src/engine/games/cli.ts [options]
Options:
  --difficulty <easy|normal|hard|expert> Chase difficulty (default: normal)
  --units <number>     Standard progress units typed (default: 15)
  --seconds <number>   Elapsed seconds (default: 15)
  --combo <number>     Current combo count (default: 20)
  --help               Show this help message`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    printHelp();
    return;
  }
  const getArg = (flag: string, fallback: string): string => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? (args[idx + 1] ?? fallback) : fallback;
  };
  const diff = getArg('--difficulty', 'normal') as DifficultyLevel;
  const units = Number(getArg('--units', '15'));
  const seconds = Number(getArg('--seconds', '15'));
  const combo = Number(getArg('--combo', '20'));
  const init = createInitialChaseState(diff);
  const next = stepChaseState(init, {
    deltaStandardUnits: units,
    elapsedSeconds: seconds,
    currentCombo: combo,
  });
  console.log(JSON.stringify(next, null, 2));
}

main();
