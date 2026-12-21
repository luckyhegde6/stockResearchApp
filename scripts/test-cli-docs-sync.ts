import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as {
  version: string;
  scripts: Record<string, string>;
};
const cliRef = await readFile(path.join(ROOT, 'docs', 'CLI_REFERENCE.md'), 'utf8');
const operatingGuide = await readFile(path.join(ROOT, 'docs', 'PIPELINE_OPERATING_GUIDE.md'), 'utf8');

assert.ok(cliRef.includes(`v${pkg.version}`), `CLI_REFERENCE.md must reference version v${pkg.version}`);
assert.ok(operatingGuide.includes(`v${pkg.version}`), `PIPELINE_OPERATING_GUIDE.md must reference version v${pkg.version}`);

const missingScripts: string[] = [];
for (const scriptName of Object.keys(pkg.scripts)) {
  if (!cliRef.includes(`\`${scriptName}\``)) {
    missingScripts.push(scriptName);
  }
}

assert.deepEqual(
  missingScripts,
  [],
  `docs/CLI_REFERENCE.md is missing package.json scripts: ${missingScripts.join(', ')}`,
);

assert.ok(!cliRef.includes('BSE_SCRIPTS_JSON'), 'docs/CLI_REFERENCE.md must not document excluded BSE_SCRIPTS_JSON');

console.log(JSON.stringify({
  ok: true,
  version: pkg.version,
  checkedScripts: Object.keys(pkg.scripts).length,
}, null, 2));
