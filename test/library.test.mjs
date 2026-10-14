import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildCliLibrary } from '../src/library.mjs';
import { run } from '../cli.mjs';

test('library combines current plugin metadata and composed commands without running either', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-library-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, '.agent/commands'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'example.mjs'), "throw new Error('must not run');");
  const result = await buildCliLibrary({ projectRoot: root, loadCatalog: () => ({ plugins: [{ id: 'example' }], commands: [{ command: 'total-recall example inspect' }] }) });
  assert.ok(result.composedCommands.some(c => c.command === 'total-recall example'));
  assert.equal(result.commands[0].command, 'total-recall example inspect');
});

test('missing verified host context fails explicitly', async () => {
  await assert.rejects(buildCliLibrary({ packageRoot: null }), /host package context/);
});

test('library is declared as a read operation with explicit optional plugin filter', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('../plugin.json', import.meta.url)));
  const library = manifest.cli.subcommands.find(c => c.name === 'library');
  assert.equal(library.effect, 'read'); assert.equal(library.output, 'json');
  assert.equal(library.args[0].flag, '--plugin'); assert.equal(typeof run, 'function');
});
