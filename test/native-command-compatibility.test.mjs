import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixture, packageRoot, put, snapshot } from './command-store-fixture.mjs';

const host = { host: true, overrides: { TR_COMMAND_NO_COMPILE: '1' } };

test('native command refuses a core built-in with its original usage exit and error', t => {
  const f = fixture(t);
  const args = ['create', 'doctor', 'return 0;'];
  const options = { ...host, status: 2 };
  const original = f.invoke(args, options);
  assert.equal(original.stderr.trim(), "Error: 'doctor' is a built-in Total Recall command; a custom command with that name could never run. Choose another name.");
  f.discoverPlugin();
  for (const input of [args, args.slice(0, 2)]) {
    const result = f.invoke(input, options);
    assert.equal(result.stderr, original.stderr);
    assert.equal(result.stdout, original.stdout);
  }
  assert.equal(snapshot(f.store), null);
});

test('native command retains its namespace help and examples through the plugin alias', t => {
  const f = fixture(t);
  const original = f.invoke(['--help'], host).stdout;
  assert.match(original, /total-recall command — Manage custom composable CLI commands/);
  f.discoverPlugin();
  for (const args of [[], ['--help'], ['-h']]) {
    assert.equal(f.invoke(args, host).stdout, original);
  }
});

test('native command list JSON retains its item shape and global filtering', t => {
  const f = fixture(t);
  f.discoverPlugin();
  const code = 'return 0;';
  f.invoke(['create', 'shared-name', code, '--global', '--description', 'Global command.'], host);
  f.invoke(['create', 'shared-name', code, '--description', 'Project command. Extra sentence.', '--risk', 'read'], host);
  assert.deepEqual(f.json(['list'], host), [
    { name: 'shared-name', scope: 'project', description: 'Project command.', risk: 'read', shadows: ['global'] },
  ]);
  assert.deepEqual(f.json(['list', '-g'], host), [
    { name: 'shared-name', scope: 'global', description: 'Global command.', risk: 'write', shadows: [] },
  ]);
});

test('plugin list JSON defaults to source paths while native command list keeps shadow scopes', t => {
  const f = fixture(t);
  f.discoverPlugin();
  f.invoke(['create', 'path-check', 'return 0;', '--global', '--description', 'Path check.', '--risk', 'read'], host);
  const plugin = { ...host, namespace: 'composable-cli' };
  assert.deepEqual(f.json(['list'], plugin), [{
    name: 'path-check', scope: 'global', path: path.join(f.store, 'global/path-check.mjs'),
    description: 'Path check.', risk: 'read',
  }]);
  assert.deepEqual(f.json(['list'], host), [{
    name: 'path-check', scope: 'global', description: 'Path check.', risk: 'read', shadows: [],
  }]);
  assert.deepEqual(f.json(['list', 'command'], plugin), f.json(['list'], plugin));
  const hostExecutable = path.join(f.root, 'installed command launcher');
  fs.symlinkSync(path.join(packageRoot, 'bin/total-recall.mjs'), hostExecutable);
  for (const options of [host, plugin]) {
    assert.deepEqual(f.json(['list'], { ...options, hostExecutable }), f.json(['list'], options));
  }
});

test('native read --json keeps the original stderr error and leaves stdout empty', t => {
  const f = fixture(t);
  const options = { ...host, status: 1 };
  const args = ['read', 'missing', '--json'];
  const original = f.invoke(args, options);
  assert.equal(original.stdout, '');
  assert.match(original.stderr, /^Error: Custom command 'missing' does not exist in /);
  f.discoverPlugin();
  const result = f.invoke(args, options);
  assert.equal(result.stdout, original.stdout);
  assert.equal(result.stderr, original.stderr.replace(path.join(f.home, '.agent/commands'),
    f.json(['status'], host).scope.project));
  const plugin = { ...options, namespace: 'composable-cli' };
  const pluginResult = f.invoke(args, plugin);
  assert.equal(pluginResult.stderr, '');
  assert.deepEqual(JSON.parse(pluginResult.stdout), { ok: false, error: result.stderr.trim().slice('Error: '.length) });
});

test('native JSON errors stay on stderr for validation, dispatch and reported operation failures', t => {
  const f = fixture(t);
  f.discoverPlugin();
  const bucket = f.json(['status'], host).scope.project;
  f.invoke(['create', 'test-failure', 'return 0;'], host);
  put(path.join(bucket, 'test-failure.test.mjs'),
    "import test from 'node:test'; test('fixture fails', () => { throw Error('fixture test error'); });");
  put(path.join(f.cwd, '.agent/commands/InvalidName.mjs'), 'invalid fixture name');
  const cases = [
    [['create', 'doctor'], 2, /is a built-in Total Recall command/],
    [['unregistered', 'example'], 1, /Unknown action: unregistered/],
    [['sync'], 2, /Usage: command sync/],
    [['test', 'test-failure'], 1, /fixture test error/],
    [['migrate', '--dry-run'], 1, /InvalidName\.mjs/],
  ];
  for (const [args, status, diagnostic] of cases) {
    const result = f.invoke([...args, '--json'], { ...host, status });
    assert.equal(result.stdout, '', args.join(' '));
    assert.match(result.stderr, diagnostic);
  }
});

test('native command preserves usage and operation error exits', async t => {
  const cases = [
    ['invalid name', ['create', 'WrongCase', 'return 0;'], 2],
    ['missing name', ['create'], 1],
    ['missing create code', ['create', 'example'], 1],
    ['missing update code', ['update', 'example'], 1],
    ['invalid risk', ['create', 'example', 'return 0;', '--risk', 'invalid'], 2],
    ['unknown action', ['unregistered', 'example'], 1],
  ];
  for (const [name, args, status] of cases) {
    await t.test(name, st => {
      const f = fixture(st);
      const options = { ...host, status };
      const original = f.invoke(args, options);
      f.discoverPlugin();
      const result = f.invoke(args, options);
      assert.equal(result.stderr, original.stderr);
      assert.equal(result.stdout, original.stdout);
    });
  }
});

test('native command warns on the second existing shadow match', t => {
  const f = fixture(t);
  f.discoverPlugin();
  f.invoke(['create', 'shadowed', 'return 1;', '--global'], host);
  const first = f.invoke(['create', 'shadowed', 'return 2;'], host);
  assert.equal(first.stderr, '');
  const conflict = f.invoke(['create', 'shadowed', 'return 3;'], { ...host, status: 1 });
  assert.match(conflict.stderr, /^Warning: 'shadowed' exists in scope 'global' but will be shadowed by a higher-priority scope\./);
});
