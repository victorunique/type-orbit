import { generateDailyQuests } from './dailyQuests';

function printHelp(): void {
  console.log(`Type Orbit Daily Quests Engine CLI
Usage:
  npx tsx src/engine/quests/cli.ts [YYYY-MM-DD]
`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }
  const date = args[0] ?? new Date().toISOString().slice(0, 10);
  console.log(JSON.stringify(generateDailyQuests(date), null, 2));
}

main();
