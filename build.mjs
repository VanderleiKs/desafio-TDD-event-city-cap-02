// The deploy runs `npm run build`, then assembles and starts the services.
// The app ships as its JavaScript source, so the build only verifies that the
// sources parse and that the emitted contract artifacts are present.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

for (const file of ['module.mjs', 'service.mjs', 'server.mjs']) {
  const result = spawnSync(process.execPath, ['--check', join(root, file)], { stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`Syntax check failed for ${file}`);
  }
}

for (const file of ['contract.json']) {
  if (!existsSync(join(root, file))) {
    throw new Error(`${file} is missing: run \`npx prisma contract emit\``);
  }
}

const contract = JSON.parse(readFileSync(join(root, 'contract.json'), 'utf8'));
const models = Object.keys(contract.storage.namespaces.public.entries.table);
for (const model of ['tb_city', 'tb_event']) {
  if (!models.includes(model)) {
    throw new Error(`contract.json is missing the ${model} table`);
  }
}

console.log('build: ok');
