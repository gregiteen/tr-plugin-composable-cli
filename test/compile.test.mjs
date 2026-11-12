import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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
  // Core compiles instructions on demand (ODC): surfaces point at the library instead of listing
  // commands, so the mutation must rebuild every connected surface and the library must name it.
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'INSTRUCTIONS.md', '.agents/rules/AGENTS.md']) assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /BEGIN INJECTED ACTIVE DIRECTIVES/);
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

test('test-path is read-only and test reports the actual child outcome as one JSON document', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-tests-'));
  const cwd = process.cwd();
  const previous = process.exitCode;
  const log = console.log;
  const messages = [];
  t.after(() => { process.chdir(cwd); process.exitCode = previous; console.log = log; fs.rmSync(root, { recursive: true, force: true }); });
  process.chdir(root);
  console.log = message => messages.push(message);
  fs.mkdirSync('.agent/commands', { recursive: true });
  const fixture = '.agent/commands/example.test.mjs';
  fs.writeFileSync(fixture, `import test from 'node:test'; import fs from 'node:fs'; test('actual test', () => fs.writeFileSync('test-ran', 'yes'));`);
  async function invoke(...args) {
    messages.length = 0;
    process.exitCode = 0;
    await run(['node', 'total-recall', 'composable-cli', ...args, '--json']);
    assert.equal(messages.length, 1);
    return JSON.parse(messages[0]);
  }
  assert.equal((await invoke('test-path', 'example')).ok, true);
  assert.equal(fs.existsSync('test-ran'), false);
  assert.equal((await invoke('test', 'example')).ok, true);
  assert.equal(fs.readFileSync('test-ran', 'utf8'), 'yes');
  fs.writeFileSync(fixture, `import test from 'node:test'; test('actual test', () => { throw Error('fixture failure'); });`);
  const failed = await invoke('test', 'example');
  assert.equal(failed.ok, false);
  assert.equal(failed.exitCode, 1);
  assert.match(failed.stdout, /fixture failure/);
  assert.equal(process.exitCode, 1);
  assert.equal((await invoke('test-path', '../example')).ok, false);
});

test('promote adds a native dispatch declaration and never bypasses a gated command', async t => {
  const packageRoot = process.env.TR_PACKAGE_ROOT;
  assert.ok(packageRoot, 'requires the pinned native host');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-promotion-'));
  const cwd = process.cwd();
  const exit = process.exitCode;
  const log = console.log;
  const messages = [];
  t.after(() => { process.chdir(cwd); process.exitCode = exit; console.log = log; fs.rmSync(root, { recursive: true, force: true }); });
  process.chdir(root);
  console.log = value => messages.push(value);
  const target = path.join(root, 'plugin');
  fs.mkdirSync(target);
  const manifestFile = path.join(target, 'plugin.json');
  fs.copyFileSync(new URL('../plugin.json', import.meta.url), manifestFile);
  async function invoke(...args) {
    messages.length = 0;
    process.exitCode = 0;
    await run(['node', 'total-recall', 'composable-cli', ...args], { packageRoot, compile: async () => ({ ok: true }) });
  }
  await invoke('create', 'promoted', 'return { data: args[0] };', '--risk', 'read');
  await invoke('promote', 'promoted', '--to-plugin', target, '--json');
  assert.equal(JSON.parse(messages[0]).ok, true, messages[0]);
  const manifest = JSON.parse(fs.readFileSync(manifestFile));
  assert.equal(manifest.commands[0].risk, 'read');
  const dispatched = spawnSync(process.execPath, [path.join(packageRoot, 'src/core/plugin-runner-child.mjs'),
    path.join(target, manifest.commands[0].handler), 'promoted', 'native-result', '--json'],
  { encoding: 'utf8', env: { ...process.env, TR_PLUGIN_COMMAND_MODE: 'composable' } });
  assert.equal(dispatched.status, 0, dispatched.stderr);
  assert.deepEqual(JSON.parse(dispatched.stdout), { ok: true, exit_code: 0, result: 'native-result' });
  await invoke('promote', 'promoted', '--to-plugin', target, '--json');
  assert.equal(JSON.parse(messages[0]).ok, false);
  await invoke('create', 'gated', 'return 1;', '--risk', 'money');
  await invoke('promote', 'gated', '--to-plugin', target, '--json');
  assert.match(JSON.parse(messages[0]).error, /risk gate/);
  assert.equal(fs.existsSync(path.join(target, 'commands/gated.mjs')), false);
  assert.deepEqual(JSON.parse(fs.readFileSync(manifestFile)), manifest);
});
