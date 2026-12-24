import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  commandCreate,
  commandRead,
  commandUpdate,
  commandRemove,
  commandList,
  safeCommandName,
  builtinCommandNames,
  generatePluginCommand,
} from '../src/command.mjs';
import { wrapCommandExecution, EXIT_CODES, isV2Command } from '../src/contract.mjs';
import { hasRiskGate, validateRisk, parseRiskArgs } from '../src/risk.mjs';
import { writeRegistry, readRegistry, listHistory, snapshotForHistory } from '../src/registry.mjs';
import { detectShadow, getCommandTargets, shadowWarning } from '../src/resolve.mjs';

let tmpDir;
let commandsDir;
let home;
let store;

beforeEach(() => {
  tmpDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'tr-composable-test-')));
  home = process.env.HOME;
  store = process.env.TR_COMMAND_STORE;
  process.env.HOME = tmpDir;
  process.env.TR_COMMAND_STORE = path.join(tmpDir, '.agent/skills/total-recall/commands');
  commandsDir = path.join(process.env.TR_COMMAND_STORE, 'global');
  fs.mkdirSync(commandsDir, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exitCode = 0;
  if (home === undefined) delete process.env.HOME; else process.env.HOME = home;
  if (store === undefined) delete process.env.TR_COMMAND_STORE; else process.env.TR_COMMAND_STORE = store;
});

test('safeCommandName validates kebab-case command identifiers', () => {
  assert.equal(safeCommandName('test-command'), 'test-command');
  assert.equal(safeCommandName('custom1'), 'custom1');
  assert.throws(() => safeCommandName('InvalidName'), /lowercase kebab-case/);
  assert.throws(() => safeCommandName('-bad'), /lowercase kebab-case/);
  assert.throws(() => safeCommandName(''), /lowercase kebab-case/);
});

test('builtinCommandNames prevents shadowing core verbs', () => {
  const builtins = builtinCommandNames();
  assert.ok(builtins.has('start'));
  assert.ok(builtins.has('secret'));
  assert.ok(builtins.has('recall'));
  assert.ok(builtins.has('brief'));

  assert.throws(() => {
    commandCreate({
      name: 'start',
      code: 'console.log("hijack");',
      commandsDir,
    });
  }, /built-in Total Recall command/);
});

test('commandCreate writes executable wrapper with annotations', () => {
  const filePath = commandCreate({
    name: 'sample-cmd',
    code: 'console.log("hello");',
    description: 'A helpful test command',
    risk: 'read',
    commandsDir,
  });

  assert.ok(fs.existsSync(filePath));
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(content.includes('// @description A helpful test command'));
  assert.ok(content.includes('// @risk read'));
  assert.ok(content.includes('console.log("hello");'));
});

test('commandRead retrieves existing command file content', () => {
  commandCreate({
    name: 'readable-cmd',
    code: 'console.log("readable");',
    commandsDir,
  });

  const content = commandRead('readable-cmd', commandsDir);
  assert.ok(content.includes('console.log("readable");'));
});

test('commandUpdate modifies code and preserves metadata tags', () => {
  commandCreate({
    name: 'updatable-cmd',
    code: 'console.log("v1");',
    description: 'Keep this description',
    risk: 'write',
    commandsDir,
  });

  commandUpdate({
    name: 'updatable-cmd',
    code: 'console.log("v2");',
    commandsDir,
  });

  const content = commandRead('updatable-cmd', commandsDir);
  assert.ok(content.includes('// @description Keep this description'));
  assert.ok(content.includes('// @risk write'));
  assert.ok(content.includes('console.log("v2");'));
});

test('commandList enumerates commands and skips their test files', () => {
  commandCreate({
    name: 'list-item-1',
    code: 'return 1;',
    description: 'First item',
    risk: 'read',
    commandsDir,
  });
  commandCreate({
    name: 'list-item-2',
    code: 'return 2;',
    description: 'Second item',
    risk: 'write',
    commandsDir,
  });

  fs.writeFileSync(path.join(commandsDir, 'list-item-1.test.mjs'), 'export {};');
  const items = commandList([{ scope: 'project', dir: commandsDir }]);
  assert.equal(items.length, 2);
  assert.equal(items[0].name, 'list-item-1');
  assert.equal(items[0].description, 'First item');
  assert.equal(items[1].name, 'list-item-2');
  assert.equal(items[1].risk, 'write');
});

test('commandList falls back to sibling SSSS markdown frontmatter when .mjs omits header tags', () => {
  fs.writeFileSync(path.join(commandsDir, 'migrated-cmd.mjs'), 'export async function run() { return 1; }\n');
  fs.writeFileSync(path.join(commandsDir, 'migrated-cmd.md'), [
    '---',
    'type: cli_command',
    'name: migrated-cmd',
    'scope: global',
    'risk: read',
    'description: Migrated command description from SSSS frontmatter',
    '---',
    '',
  ].join('\n'));
  const items = commandList([{ scope: 'global', dir: commandsDir }]);
  const migrated = items.find(i => i.name === 'migrated-cmd');
  assert.ok(migrated);
  assert.equal(migrated.description, 'Migrated command description from SSSS frontmatter');
  assert.equal(migrated.risk, 'read');
});

test('commandRemove unlinks the command file', () => {
  commandCreate({
    name: 'delete-me',
    code: 'return 0;',
    commandsDir,
  });

  assert.ok(fs.existsSync(path.join(commandsDir, 'delete-me.mjs')));
  commandRemove('delete-me', commandsDir);
  assert.ok(!fs.existsSync(path.join(commandsDir, 'delete-me.mjs')));
});

test('generatePluginCommand creates wrapper from plugin manifest', () => {
  const pluginDir = path.join(tmpDir, 'mock-plugin');
  fs.mkdirSync(pluginDir, { recursive: true });
  fs.writeFileSync(path.join(pluginDir, 'handler.mjs'), 'export async function run() { return { ok: true }; }\n');
  fs.writeFileSync(path.join(pluginDir, 'plugin.json'), JSON.stringify({
    id: 'mock-plugin',
    name: 'Mock Plugin',
    version: '1.0.0',
    commands: [
      {
        name: 'mock-verb',
        handler: './handler.mjs',
        description: 'Runs mock action',
        background: false,
      },
    ],
  }));

  const outPath = generatePluginCommand(pluginDir, 'mock-verb', commandsDir);
  assert.ok(fs.existsSync(outPath));
  const content = fs.readFileSync(outPath, 'utf8');
  assert.ok(content.includes('// Generated from plugin mock-plugin'));
  assert.ok(content.includes('Runs mock action'));
  assert.doesNotMatch(content, /^\/\/ @risk /m);
});

test('plugin wrappers preserve declared effects and reject invalid effects before writing', () => {
  fs.writeFileSync(path.join(tmpDir, 'handler.mjs'), 'export default () => 1;');
  function generate(effect, background = false) {
    const name = `sample-${effect === 'destructive' ? 'delete' : 'run'}`;
    const commands = [{ name, handler: './handler.mjs', effect, background }];
    fs.writeFileSync(path.join(tmpDir, 'plugin.json'), JSON.stringify({ id: 'sample', commands }));
    return generatePluginCommand(tmpDir, name, commandsDir);
  }
  for (const effect of ['read', 'send', null, 'write\n// @risk read']) {
    assert.throws(() => generate(effect, true), /effect/);
    assert.deepEqual(fs.readdirSync(commandsDir), []);
  }
  assert.match(fs.readFileSync(generate('destructive'), 'utf8'), /^\/\/ @risk destructive$/m);
  assert.match(fs.readFileSync(generate('write', true), 'utf8'), /^\/\/ @risk write$/m);
});

test('contract wrapCommandExecution handles standard CLI contracts', async () => {
  const handler = async (args) => {
    if (args.includes('--fail')) {
      const err = new Error('Intentional failure');
      err.exitCode = EXIT_CODES.ERROR;
      throw err;
    }
    return { data: 'success-result' };
  };

  const runner = wrapCommandExecution({
    name: 'contract-test',
    description: 'Contract test command',
    handler,
  });

  // Test successful execution
  const res = await runner(['node', 'total-recall', 'contract-test', 'foo'], false);
  assert.deepEqual(res, { data: 'success-result' });
  assert.equal(process.exitCode, EXIT_CODES.OK);

  // Test error execution
  await runner(['node', 'total-recall', 'contract-test', '--fail'], false);
  assert.equal(process.exitCode, EXIT_CODES.ERROR);
});

// === Risk Gate Tests ===

test('hasRiskGate identifies gated risk classes', () => {
  assert.equal(hasRiskGate('read'), false);
  assert.equal(hasRiskGate('write'), false);
  assert.equal(hasRiskGate('money'), true);
  assert.equal(hasRiskGate('dns-cert'), true);
  assert.equal(hasRiskGate('production-deploy'), true);
  assert.equal(hasRiskGate('secret-revoke'), true);
});

test('validateRisk accepts valid classes and rejects invalid', () => {
  assert.equal(validateRisk('read'), 'read');
  assert.equal(validateRisk('money'), 'money');
  assert.throws(() => validateRisk('unknown'), /Unknown risk class/);
  assert.throws(() => validateRisk(''), /Unknown risk class/);
});

test('parseRiskArgs extracts --yes from args', () => {
  const { cleanArgs, hasYes } = parseRiskArgs(['--yes', 'deploy', '--verbose']);
  assert.equal(hasYes, true);
  assert.deepEqual(cleanArgs, ['deploy', '--verbose']);

  const result2 = parseRiskArgs(['deploy']);
  assert.equal(result2.hasYes, false);
  assert.deepEqual(result2.cleanArgs, ['deploy']);
});

// === Registry Tests ===

test('writeRegistry and readRegistry round-trip', () => {
  const name = 'registry-test';
  commandCreate({ name, code: 'console.log("reg");', commandsDir });

  const doc = writeRegistry({
    name,
    commandsDir,
    scope: 'project',
    risk: 'write',
    version: 1,
    author: 'test',
    description: 'Registry test command',
    source: 'inline',
  });

  assert.equal(doc.type, 'cli_command');
  assert.equal(doc.name, name);
  assert.equal(doc.risk, 'write');

  const read = readRegistry(name, commandsDir);
  assert.ok(read);
  assert.equal(read.name, name);
  assert.equal(read.risk, 'write');
  assert.equal(read.scope, 'project');
});

test('snapshotForHistory saves a version and listHistory returns it', () => {
  const name = 'history-test';
  commandCreate({ name, code: 'console.log("v1");', commandsDir });

  // Write initial registry
  writeRegistry({
    name,
    commandsDir,
    scope: 'project',
    risk: 'read',
    version: 1,
    author: 'test',
  });

  // Update the command (simulating a new version)
  fs.writeFileSync(path.join(commandsDir, `${name}.mjs`), 'console.log("v2");\n', 'utf8');

  // Snapshot current
  snapshotForHistory(name, commandsDir);

  const versions = listHistory(name, commandsDir);
  assert.ok(versions.length > 0);
  assert.ok(versions.includes(1));
});

// === Resolve Tests ===

test('detectShadow refuses built-in names', () => {
  assert.throws(() => detectShadow('start'), /built-in Total Recall command/);
  assert.throws(() => detectShadow('secret'), /built-in Total Recall command/);
});

test('detectShadow with throwOnBuiltin=false returns level:builtin', () => {
  const result = detectShadow('start', { throwOnBuiltin: false });
  assert.equal(result.level, 'builtin');
  assert.equal(result.shadows, 'start');
});

test('shadowWarning returns warning for shadowed commands', () => {
  const warn = shadowWarning('start');
  assert.ok(warn);
  assert.ok(warn.includes('built-in'));
});

// === Contract: isV2Command ===

test('isV2Command detects v2 files', () => {
  const v2Path = path.join(commandsDir, 'v2-detect.mjs');
  fs.writeFileSync(v2Path, 'export const meta = { name: "test", risk: "read", version: 2 };\nexport default async function main() {}\n');
  assert.equal(isV2Command(v2Path), true);
});

test('isV2Command returns false for v1 or missing files', () => {
  const v1Path = path.join(commandsDir, 'v1-detect.mjs');
  fs.writeFileSync(v1Path, 'export async function run() {}\n');
  assert.equal(isV2Command(v1Path), false);

  const missingPath = path.join(commandsDir, 'nonexistent.mjs');
  assert.equal(isV2Command(missingPath), false);
});
