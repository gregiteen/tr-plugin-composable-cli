import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compileCommandMutation, MUTATIONS } from '../src/compile.mjs';
import { run } from '../cli.mjs';
import { fixture, packageRoot, put, snapshot } from './command-store-fixture.mjs';
import { bucketFor, projectIdentity } from '../src/store.mjs';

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
  const isolated = fixture(t);
  const root = isolated.cwd;
  isolated.selectEnvironment();
  const cwd = process.cwd(); const exitCode = process.exitCode;
  process.chdir(root);
  t.after(() => { process.chdir(cwd); process.exitCode = exitCode; });
  const bucket = bucketFor({ scope: 'project', project: projectIdentity(root) });
  const file = path.join(bucket, 'example.mjs');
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
  const stdout = [];
  const stderr = [];
  const { log, error } = console;
  try {
    console.log = value => stdout.push(value);
    console.error = value => stderr.push(value);
    await run(['node', 'total-recall', 'command', 'create', 'changed', 'return 4;', '--json'],
      { compile: async () => ({ ok: false, error: 'broken compiler' }) });
  } finally {
    Object.assign(console, { log, error });
  }
  assert.deepEqual(stdout, []);
  assert.match(stderr.join('\n'), /broken compiler/);
  assert.equal(process.exitCode, 1); assert.ok(fs.existsSync(path.join(bucket, 'changed.mjs')));
  assert.equal(snapshot(path.join(root, '.agent')), null);
});

test('plugin creation binds the registry to the wrapper effect without guessing or overriding', t => {
  const { cwd, store, invoke, json } = fixture(t);
  put(path.join(cwd, 'handler.mjs'), 'export default () => 1;');
  const commands = ['read', 'write', undefined, 'destructive'].map((effect, i) => ({
    name: `example-${i}`, handler: './handler.mjs', effect, background: effect === 'write',
  }));
  put(path.join(cwd, 'plugin.json'), JSON.stringify({ id: 'example', commands }));
  const create = i => ['create', `example-${i}`, '--from-plugin', cwd, '--global'];
  for (const args of [create(2), create(3), [...create(1), '--risk', 'read']]) {
    assert.match(json(args, { status: 2 }).error, /effect/);
    for (const ext of ['md', 'mjs']) assert.equal(fs.existsSync(path.join(store, 'global', `${args[1]}.${ext}`)), false);
  }
  for (const i of [0, 1]) {
    invoke(create(i));
    const { registry, code } = json(['show', commands[i].name, '--global']);
    assert.equal(registry.risk, commands[i].effect);
    assert.equal(registry.background_allowed, commands[i].background);
    assert.equal(code.split('\n')[1], `// @risk ${registry.risk}`);
  }
});

test('native Total Recall routes command management to the plugin and leaves repository state untouched', t => {
  const { cwd, invoke, json, discoverPlugin } = fixture(t);
  discoverPlugin();
  const agent = path.join(cwd, '.agent');
  put(path.join(agent, 'skills/total-recall/config/clients.json'), JSON.stringify(['codex', 'claude-code']));
  const before = snapshot(agent);
  const host = { host: true };
  assert.match(invoke(['sync', '--help'], host).stdout, /Usage: total-recall composable-cli sync <bundle>/);
  invoke(['create', 'native-example', 'return 1;', '--description', 'First description'], host);
  assert.ok(json(['list'], host).some(c => c.name === 'native-example'));
  invoke(['update', 'native-example', 'return 2;', '--description', 'Updated description'], host);
  assert.equal(json(['list'], host).find(c => c.name === 'native-example').description, 'Updated description');
  const bundle = json(['release'], host);
  assert.equal(bundle.published, false);
  assert.equal(json(['sync', bundle.bundle], host).installed, 1);
  assert.equal(json(['migrate', '--dry-run'], host).ok, true);
  invoke(['remove', 'native-example'], host);
  assert.match(invoke(['read', 'native-example'], host).stdout, /return 2/);
  assert.deepEqual(snapshot(agent), before);
  assert.equal(fs.existsSync(path.join(cwd, 'AGENTS.md')), false);
});

test('untyped custom commands cannot execute through subprocess compatibility', async t => {
  const { tr: compose } = await import('../src/compose.mjs');
  const isolated = fixture(t);
  isolated.selectEnvironment();
  const root = isolated.cwd;
  const cwd = process.cwd();
  t.after(() => { process.chdir(cwd); });
  process.chdir(root);
  fs.mkdirSync(path.join(root, '.agent/commands'), { recursive: true });
  fs.writeFileSync(path.join(root, '.agent/commands/untyped.mjs'), 'throw new Error("must not execute");');
  const result = await compose('untyped');
  assert.equal(result.ok, false);
  assert.match(result.error, /requires native metadata/);
});

test('test-path is read-only and test reports the actual child outcome as one JSON document', async t => {
  const isolated = fixture(t);
  isolated.selectEnvironment();
  const root = isolated.cwd;
  const cwd = process.cwd();
  const previous = process.exitCode;
  const log = console.log;
  const messages = [];
  t.after(() => { process.chdir(cwd); process.exitCode = previous; console.log = log; });
  process.chdir(root);
  console.log = message => messages.push(message);
  fs.mkdirSync('.agent/commands', { recursive: true });
  const testFile = '.agent/commands/example.test.mjs';
  fs.writeFileSync(testFile, `import test from 'node:test'; import fs from 'node:fs'; test('actual test', () => fs.writeFileSync('test-ran', 'yes'));`);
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
  fs.writeFileSync(testFile, `import test from 'node:test'; test('actual test', () => { throw Error('fixture failure'); });`);
  const failed = await invoke('test', 'example');
  assert.equal(failed.ok, false);
  assert.equal(failed.exitCode, 1);
  assert.match(failed.stdout, /fixture failure/);
  assert.equal(process.exitCode, 1);
  assert.equal((await invoke('test-path', '../example')).ok, false);
});

test('promote adds a native dispatch declaration and never bypasses a gated command', async t => {
  const isolated = fixture(t);
  const root = isolated.cwd;
  isolated.selectEnvironment();
  const cwd = process.cwd();
  const exit = process.exitCode;
  const log = console.log;
  const messages = [];
  t.after(() => { process.chdir(cwd); process.exitCode = exit; console.log = log; });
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
