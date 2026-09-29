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
import { wrapCommandExecution, EXIT_CODES } from '../src/contract.mjs';

let tmpDir;
let commandsDir;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-composable-test-'));
  commandsDir = path.join(tmpDir, 'commands');
  fs.mkdirSync(commandsDir, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exitCode = 0;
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

test('commandList enumerates commands across scopes', () => {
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

  const items = commandList([{ scope: 'project', dir: commandsDir }]);
  assert.equal(items.length, 2);
  assert.equal(items[0].name, 'list-item-1');
  assert.equal(items[0].description, 'First item');
  assert.equal(items[1].name, 'list-item-2');
  assert.equal(items[1].risk, 'write');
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
