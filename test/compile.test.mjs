import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compileCommandMutation, MUTATIONS } from '../src/compile.mjs';
import { run } from '../cli.mjs';

test('mutations compile project or shared scopes and propagate compiler failure', async () => {
  const calls = [];
  const compile = async (...args) => { calls.push(args); return { ok: true }; };
  await compileCommandMutation([], { projectRoot: '/selected/project', compile });
  await compileCommandMutation(['--global'], { projectRoot: '/selected/project', compile });
  await compileCommandMutation(['--group', 'team'], { projectRoot: '/selected/project', compile });
  assert.deepEqual(calls, [['/selected/project', false], ['/selected/project', true], ['/selected/project', true]]);
  await assert.rejects(compileCommandMutation([], { compile: async () => ({ ok: false, error: 'permission denied' }) }), /permission denied.*total-recall compile/);
  await assert.rejects(compileCommandMutation([], { packageRoot: null }), /host package context/);
  assert.deepEqual([...MUTATIONS], ['create', 'update', 'remove', 'rollback', 'promote']);
});

test('real create/update/remove compile after writes; reads and failed writes do not', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-compile-'));
  const cwd = process.cwd(); const exitCode = process.exitCode;
  process.chdir(root);
  t.after(() => { process.chdir(cwd); process.exitCode = exitCode; fs.rmSync(root, { recursive: true, force: true }); });
  const file = path.join(root, '.agent/commands/example.mjs');
  const states = [];
  const dependencies = { compile: async () => { states.push(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null); return { ok: true }; } };
  const invoke = args => run(['node', 'total-recall', 'composable-cli', ...args], dependencies);
  await invoke(['create', 'example', 'return 1;']);
  await invoke(['read', 'example']);
  await invoke(['update', 'example', 'return 2;']);
  await invoke(['remove', 'example']);
  assert.equal(states.length, 3); assert.match(states[0], /return 1/); assert.match(states[1], /return 2/); assert.equal(states[2], null);
  await invoke(['update', 'missing', 'return 3;']);
  assert.equal(states.length, 3); assert.equal(process.exitCode, 1);
  process.exitCode = undefined;
  await run(['node', 'total-recall', 'composable-cli', 'create', 'changed', 'return 4;'], { compile: async () => ({ ok: false, error: 'broken compiler' }) });
  assert.equal(process.exitCode, 1); assert.ok(fs.existsSync(path.join(root, '.agent/commands/changed.mjs')));
});

test('native host compilation refreshes composed library and connected surfaces after real mutations', async t => {
  const trPackageRoot = process.env.TR_PACKAGE_ROOT || (fs.existsSync(path.resolve(import.meta.dirname, '../../total-recall/bin/total-recall.mjs')) ? path.resolve(import.meta.dirname, '../../total-recall') : null);
  if (!trPackageRoot) {
    t.skip('test requires the sanctioned native host snapshot');
    return;
  }
  process.env.TR_PACKAGE_ROOT = trPackageRoot;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-native-'));
  const cwd = process.cwd(); const exitCode = process.exitCode;
  const previousEnv = { agent: process.env._TR_TEST_AGENT_DIR, secrets: process.env.TR_SECRETS_BRAIN };
  process.env._TR_TEST_AGENT_DIR = path.join(root, 'isolated-global');
  process.env.TR_SECRETS_BRAIN = path.join(root, 'isolated-global/skills/total-recall');
  process.chdir(root);
  t.after(() => {
    process.chdir(cwd); process.exitCode = exitCode;
    for (const [key, value] of [['_TR_TEST_AGENT_DIR', previousEnv.agent], ['TR_SECRETS_BRAIN', previousEnv.secrets]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    fs.rmSync(root, { recursive: true, force: true });
  });
  const config = path.join(root, '.agent/skills/total-recall/config');
  fs.mkdirSync(config, { recursive: true });
  fs.writeFileSync(path.join(config, 'clients.json'), JSON.stringify(['codex', 'claude-code', 'antigravity']));
  const invoke = args => run(['node', 'total-recall', 'composable-cli', ...args]);
  const library = () => JSON.parse(fs.readFileSync(path.join(root, '.agent/skills/total-recall/memory-derived/cli-library.json')));
  await invoke(['create', 'native-example', 'return 1;', '--description', 'First description']);
  assert.equal(process.exitCode, exitCode);
  assert.ok(library().composedCommands.some(c => c.name === 'native-example'));
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'INSTRUCTIONS.md', '.agents/rules/AGENTS.md']) assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /native-example/);
  await invoke(['update', 'native-example', 'return 2;', '--description', 'Updated description']);
  assert.match(library().composedCommands.find(c => c.name === 'native-example').description, /Updated description/);
  await invoke(['remove', 'native-example']);
  assert.ok(!library().composedCommands.some(c => c.name === 'native-example'));
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), /native-example/);
});

test('untyped custom commands cannot execute through subprocess compatibility', async t => {
  const { tr: compose } = await import('../src/compose.mjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'native-command-'));
  const cwd = process.cwd();
  t.after(() => { process.chdir(cwd); fs.rmSync(root, { recursive: true, force: true }); });
  process.chdir(root);
  fs.mkdirSync(path.join(root, '.agent/commands'), { recursive: true });
  fs.writeFileSync(path.join(root, '.agent/commands/untyped.mjs'), 'throw new Error("must not execute");');
  const result = await compose('untyped');
  assert.equal(result.ok, false);
  assert.match(result.error, /requires native metadata/);
});
