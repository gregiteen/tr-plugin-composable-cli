import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, snapshot } from './command-store-fixture.mjs';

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
