import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixture, put, snapshot } from './command-store-fixture.mjs';
import { projectIdentity } from '../src/store.mjs';

test('store CRUD, history, test execution and bundle operations leave repository .agent absent', t => {
  const f = fixture(t);
  const agent = path.join(f.cwd, '.agent');
  const before = snapshot(agent);
  const unchanged = () => assert.deepEqual(snapshot(agent), before);
  const invoke = (...args) => { const outcome = f.invoke(args); unchanged(); return outcome; };
  const json = (...args) => { const outcome = f.json(args); unchanged(); return outcome; };
  const status = json('status');
  assert.equal(status.store, f.store);
  assert.equal(status.scope.global, path.join(f.store, 'global'));

  invoke('create', 'hello', 'return 1;', '--description', 'Brief greeting', '--risk', 'read');
  const bucket = status.scope.project;
  const doc = json('show', 'hello').registry;
  assert.equal(doc.project, 'example.test/org/project');
  assert.equal(doc.scope, 'project');
  assert.equal(doc.risk, 'read');
  for (const state of ['.events', '.idempotency', '.leases', '.ssss-intents']) {
    assert.ok(fs.statSync(path.join(f.store, state)).isDirectory(), state);
    assert.equal(fs.existsSync(path.join(bucket, state)), false, state);
  }
  assert.match(invoke('read', 'hello').stdout, /return 1/);
  invoke('update', 'hello', 'return 2;');
  assert.deepEqual(json('history', 'hello').versions, [1]);
  invoke('rollback', 'hello', '1');
  assert.match(invoke('read', 'hello').stdout, /return 1/);
  assert.deepEqual(Object.keys(json('list', '--paths')[0]), ['name', 'scope', 'path', 'description', 'risk']);
  const testFile = put(path.join(bucket, 'hello.test.mjs'), "import test from 'node:test'; test('pass', () => {});");
  assert.equal(json('test-path', 'hello').testFile, testFile);
  assert.equal(json('test', 'hello').ok, true);
  json('migrate', '--dry-run');
  const bundle = json('release').bundle;
  assert.equal(json('sync', bundle).installed, 1);
  const target = path.join(f.cwd, 'plugin');
  fs.mkdirSync(target);
  fs.copyFileSync(new URL('../plugin.json', import.meta.url), path.join(target, 'plugin.json'));
  assert.equal(json('promote', 'hello', '--to-plugin', target).ok, true);
  for (const verb of ['migrate', 'release', 'sync']) assert.match(invoke(verb, '--help').stdout, new RegExp(`Usage: total-recall composable-cli ${verb}\\b`));
  invoke('remove', 'hello');
  assert.equal(fs.existsSync(path.join(bucket, 'hello.mjs')), false);
});

test('repository or linked overrides fall back to global state and destinations under .agent are rejected', t => {
  const f = fixture(t);
  const repoState = path.join(f.cwd, '.agent/skills/total-recall/plugin-state/composable-cli');
  const fallback = path.join(f.brain, 'plugin-state/composable-cli/commands');
  const overrides = { TR_COMMAND_STORE: '', TR_PLUGIN_STATE_DIR: repoState };
  assert.equal(f.json(['status'], { overrides }).store, fallback);
  f.invoke(['create', 'safe', 'return 1;'], { overrides });
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
  assert.equal(f.json(['status'], { overrides: { TR_COMMAND_STORE: path.join(repoState, 'commands') } }).store, fallback);

  const repoAgent = path.join(f.cwd, '.agent');
  put(path.join(repoAgent, 'plugin/plugin.json'), '{}');
  const before = snapshot(repoAgent);
  fs.symlinkSync(repoAgent, path.join(f.brain, 'linked'));
  assert.equal(f.json(['status'], { overrides: { TR_COMMAND_STORE: path.join(f.brain, 'linked/commands') } }).store, fallback);
  const problem = f.json(['promote', 'safe', '--to-plugin', path.join(repoAgent, 'plugin')], { overrides, status: 1 });
  assert.match(problem.error, /repository \.agent/);
  fs.symlinkSync(repoAgent, path.join(fallback, 'global'));
  const write = f.json(['create', 'blocked', 'return 1;', '--global'], { overrides, status: 1 });
  assert.match(write.error, /repository \.agent/);
  assert.deepEqual(snapshot(repoAgent), before);
});

test('project identity matches SSH and HTTPS origins and falls back to the brain project ID', t => {
  const f = fixture(t);
  const second = f.repo('different-checkout', 'https://example.test/org/project');
  assert.equal(projectIdentity(second), projectIdentity(f.cwd));
  const noRemote = f.repo('no-remote', null);
  const refused = f.json(['create', 'missing-owner', 'return 1;'], { inRepo: noRemote, status: 1 });
  assert.match(refused.error, /Git origin or a Total Recall project_id/);
  assert.equal(snapshot(path.join(noRemote, '.agent')), null);
  put(path.join(noRemote, '.agent/skills/total-recall/config/brain.json'), '{"project_id":"stable-project-id"}');
  const before = snapshot(path.join(noRemote, '.agent'));
  f.invoke(['create', 'brain-owned', 'return 1;'], { inRepo: noRemote });
  assert.equal(f.json(['show', 'brain-owned'], { inRepo: noRemote }).registry.project, 'stable-project-id');
  assert.deepEqual(snapshot(path.join(noRemote, '.agent')), before);
});

test('the default store follows an explicitly relocated global skills tree', t => {
  const f = fixture(t);
  const skills = path.join(f.root, 'relocated-skills');
  fs.mkdirSync(skills);
  fs.mkdirSync(path.join(f.home, '.agent'));
  fs.symlinkSync(skills, path.join(f.home, '.agent/skills'));
  const overrides = { TR_COMMAND_STORE: '', TR_PLUGIN_STATE_DIR: path.join(f.brain, 'plugin-state/composable-cli') };
  assert.equal(f.json(['status'], { overrides }).store, path.join(skills, 'total-recall/plugin-state/composable-cli/commands'));
  f.invoke(['create', 'relocated', 'return 1;'], { overrides });
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});
