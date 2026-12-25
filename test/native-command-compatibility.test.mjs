import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixture, packageRoot, providerHostSkip, put, snapshot } from './command-store-fixture.mjs';

const host = { host: true, overrides: { TR_COMMAND_NO_COMPILE: '1' } };
const plugin = { ...host, namespace: 'composable-cli' };

test('composable-cli keeps its own namespace help', t => {
  const f = fixture(t);
  f.discoverPlugin();
  const stdout = f.invoke(['--help'], plugin).stdout;
  assert.match(stdout, /^total-recall composable-cli — Dynamic agent command composition engine/);
  assert.match(stdout, /This comes from the plugin's manifest, and nothing was run\./);
  for (const spelling of ['-h', 'help']) {
    assert.equal(f.invoke([spelling], plugin).stdout, stdout);
  }
  assert.match(f.invoke(['create', '--help'], plugin).stdout, /^total-recall composable-cli create — Create a new custom CLI command/);
});

test('inactive composable-cli returns the same nested manifest help as active',
  { skip: providerHostSkip }, t => {
    const f = fixture(t);
    f.discoverPlugin();
    const args = ['create', '--help'];
    const active = f.invoke(args, plugin);
    const policy = put(path.join(f.brain, 'memory-vault/system/plugins/composable-cli.md'), `---
type: plugin_record
plugin_id: composable-cli
title: Fixture
description: Inactive plugin help fixture
timestamp: '2026-12-01T01:00:00Z'
runtime_enabled: false
---
`);
    const before = fs.readFileSync(policy);
    const inactive = f.invoke(args, plugin);
    assert.equal(inactive.stdout, active.stdout);
    assert.equal(inactive.stderr, '');
    assert.deepEqual(fs.readFileSync(policy), before);
    assert.equal(snapshot(f.store), null);
    assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
  });

test('bare composable-cli runs status', t => {
  const f = fixture(t);
  f.discoverPlugin();
  assert.equal(f.invoke([], plugin).stdout, f.invoke(['status'], plugin).stdout);
  const status = f.json(['status'], plugin);
  assert.equal(status.plugin, 'composable-cli');
  assert.equal(status.store, f.store);
});

test('an unknown composable-cli subcommand keeps its usage exit and stderr', t => {
  const f = fixture(t);
  f.discoverPlugin();
  for (const args of [['unregistered'], ['unregistered', 'example', '--json'], ['--json']]) {
    const result = f.invoke(args, { ...plugin, status: 2 });
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, `Composable CLI: "${args[0]}" is not implemented.\n`);
  }
});

test('plugin JSON keeps its validation exits, errors, and unfiltered list', t => {
  const f = fixture(t);
  f.discoverPlugin();
  for (const action of ['create', 'update', 'read', 'remove']) {
    const error = f.json([action, 'InvalidName', 'return 0;'], { ...plugin, status: 1 });
    assert.deepEqual(error, { ok: false, error: 'Command name must be lowercase kebab-case (1–64 characters)' });
  }
  assert.deepEqual(f.json(['create', 'help', 'return 0;'], { ...plugin, status: 2 }), {
    ok: false, error: "'help' is a built-in Total Recall command; a custom command with that name could never run.",
  });
  f.invoke(['create', 'project-local', 'return 0;'], plugin);
  const list = f.json(['list'], plugin);
  assert.equal(list[0].scope, 'project');
  assert.deepEqual(f.json(['list', '--global', 'AnyName'], plugin), list);
  assert.deepEqual(f.json(['history', 'InvalidName'], plugin), { name: 'InvalidName', versions: [] });
});

test('native JSON mutations keep their original success output and source handling', t => {
  const baseline = fixture(t);
  // A bundled host discovers the scaffold plugin even with an empty global plugin directory.
  const unaliased = JSON.parse(fs.readFileSync(new URL('../plugin.json', import.meta.url), 'utf8'));
  delete unaliased.cli.alias;
  const baselinePlugin = path.join(baseline.root, 'unaliased-plugin');
  put(path.join(baselinePlugin, 'plugin.json'), JSON.stringify(unaliased));
  baseline.discoverPlugin(baselinePlugin);
  const f = fixture(t);
  f.discoverPlugin();
  const oldDir = path.join(baseline.home, '.agent/commands');
  const newDir = path.join(f.store, 'global');
  const cases = [
    ['create', 'fixture-command', 'const args = ["example"]; return args;'],
    ['read', 'fixture-command'],
    ['list'],
    ['update', 'fixture-command', 'export default function () { return 42; }'],
    ['read', 'fixture-command'],
    ['remove', 'fixture-command'],
  ];
  for (const args of cases) {
    const input = [...args, '--global', '--json'];
    const previous = baseline.invoke(input, host);
    const current = f.invoke(input, host);
    assert.equal(current.stdout, previous.stdout.replaceAll(oldDir, newDir), args[0]);
    assert.equal(current.stderr, previous.stderr, args[0]);
  }
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});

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
    { name: 'shared-name', scope: 'global', description: 'Global command.', risk: null, shadows: [] },
  ]);
});

test('plugin list JSON defaults to source paths while native command list keeps shadow scopes', t => {
  const f = fixture(t);
  f.discoverPlugin();
  f.invoke(['create', 'path-check', 'return 0;', '--global', '--description', 'Path check.', '--risk', 'read'], host);
  const plugin = { ...host, namespace: 'composable-cli' };
  const pluginList = f.json(['list'], plugin);
  assert.equal(pluginList.length, 1);
  assert.equal(pluginList[0].name, 'path-check');
  assert.equal(pluginList[0].scope, 'global');
  assert.equal(pluginList[0].path, path.join(f.store, 'global/path-check.mjs'));
  assert.equal(pluginList[0].description, 'Path check.');
  assert.equal(pluginList[0].risk, 'read');
  assert.equal(pluginList[0].command, 'total-recall path-check');
  assert.equal(pluginList[0].version, 1);
  assert.equal(pluginList[0].digest_match, true);
  assert.ok(Array.isArray(pluginList[0].predictions) && pluginList[0].predictions.length > 0);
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
