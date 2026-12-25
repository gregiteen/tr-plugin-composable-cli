import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { fixture, providerHostSkip, put, snapshot } from './command-store-fixture.mjs';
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
  const listed = json('list')[0];
  for (const key of ['name', 'scope', 'path', 'description', 'risk', 'command', 'version', 'digest_match', 'has_test', 'health', 'predictions']) {
    assert.ok(Object.hasOwn(listed, key), `missing list field ${key}`);
  }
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
  put(path.join(noRemote, '.agent/skills/total-recall/config/brain.json'), '{"project_id":"stable-project-id"}');
  put(path.join(second, '.agent/skills/total-recall/config/brain.json'), '{"project_id":"other-project-id"}');
  assert.equal(projectIdentity(second), 'example.test/org/project');
  const before = snapshot(path.join(noRemote, '.agent'));
  f.invoke(['create', 'brain-owned', 'return 1;'], { inRepo: noRemote });
  assert.equal(f.json(['show', 'brain-owned'], { inRepo: noRemote }).registry.project, 'stable-project-id');
  assert.deepEqual(snapshot(path.join(noRemote, '.agent')), before);
});

test('originless commands register and resolve by canonical project path', t => {
  const f = fixture(t);
  const cwd = f.repo('originless', null);
  const child = path.join(cwd, 'nested');
  fs.mkdirSync(child);
  const alias = path.join(f.root, 'project-alias');
  fs.symlinkSync(cwd, alias);
  const expected = `path:${fs.realpathSync(cwd)}`;
  assert.equal(projectIdentity(cwd), expected);
  assert.equal(projectIdentity(path.join(alias, 'nested')), expected);

  f.invoke(['create', 'path-owned', 'return 42;'], { inRepo: child });
  assert.equal(f.json(['show', 'path-owned'], { inRepo: alias }).registry.project, expected);
  assert.match(f.invoke(['read', 'path-owned'], { inRepo: cwd }).stdout, /return 42/);
  assert.deepEqual(f.json(['list'], { inRepo: f.repo('unrelated', null) }), []);
  assert.equal(snapshot(path.join(cwd, '.agent')), null);

  const localOrigin = path.join(f.root, 'upstream.git');
  const withOrigin = f.repo('local-origin', localOrigin);
  const sameOrigin = f.repo('same-local-origin', localOrigin);
  assert.doesNotMatch(projectIdentity(withOrigin), /^path:/);
  assert.equal(projectIdentity(withOrigin), projectIdentity(sameOrigin));
});

test('background wrapper writes private logs to each owner bucket and leaves repository .agent untouched', async t => {
  const f = fixture(t);
  f.selectEnvironment();
  const agent = path.join(f.cwd, '.agent');
  put(path.join(agent, 'keep'), 'unchanged');
  const before = snapshot(agent);
  const contract = new URL('../src/contract.mjs', import.meta.url);
  const runner = put(path.join(f.root, 'background-runner.mjs'), `
    import { wrapCommandExecution } from ${JSON.stringify(contract.href)};
    const owner = JSON.parse(process.argv[2]);
    await wrapCommandExecution({
      name: 'background-cmd', backgroundAllowed: true, owner: owner ?? undefined,
      handler(args) {
        console.log('args: ' + JSON.stringify(args));
        console.error('stderr captured');
      },
    })();
  `);

  for (const [owner, bucket] of [
    [null, f.json(['status']).scope.project],
    [{ scope: 'global' }, path.join(f.store, 'global')],
    [{ scope: 'group', group: 'test-group' }, path.join(f.store, 'group-test-group')],
  ]) {
    const result = spawnSync(process.execPath,
      [runner, JSON.stringify(owner), '--background', '--json', 'two words'], { cwd: f.cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.deepEqual(snapshot(agent), before);
    const { ok, pid, report } = JSON.parse(result.stdout);
    assert.equal(ok, true);
    assert.ok(pid > 0);
    assert.equal(path.dirname(report), path.join(bucket, 'reports'));
    assert.equal(fs.statSync(report).mode & 0o777, 0o600);
    let output = '';
    for (let tries = 0; tries < 100; tries++) {
      output = fs.readFileSync(report, 'utf8');
      if (output.includes('"exit_code":0')) break;
      await wait(20);
    }
    assert.match(output, /args: \["two words"\]/);
    assert.match(output, /stderr captured/);
    assert.match(output, /"exit_code":0/);
  }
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

test('core dispatch resolves the command store inside another plugin process', { skip: providerHostSkip }, t => {
  const f = fixture(t);
  f.discoverPlugin();
  const overrides = { TR_COMMAND_STORE: '' };
  f.invoke(['create', 'scheduled-probe', 'console.log("project command ran");'], { overrides });
  const result = f.invoke([], {
    host: true,
    namespace: 'scheduled-probe',
    overrides: { ...overrides, TR_PLUGIN_ID: 'automations',
      TR_PLUGIN_STATE_DIR: path.join(f.brain, 'plugin-state/automations') },
  });
  assert.equal(result.stdout.trim(), 'project command ran');
});

test('AGENT_DIR selects the global store and legacy commands outside HOME', t => {
  const f = fixture(t);
  const agent = path.join(f.root, 'global-agent');
  const brain = path.join(agent, 'skills/total-recall');
  const defaultStore = path.join(brain, 'plugin-state/composable-cli/commands');
  const state = path.join(brain, 'fixture-plugin-state/composable-cli');
  const overrides = { AGENT_DIR: agent, _TR_TEST_AGENT_DIR: path.join(f.root, 'unused-agent'),
    TR_COMMAND_STORE: '' };

  assert.equal(f.json(['status'], { overrides }).store, defaultStore);
  const runnerEnv = { ...overrides, TR_PLUGIN_ID: 'composable-cli', TR_PLUGIN_STATE_DIR: state };
  assert.equal(f.json(['status'], { overrides: runnerEnv }).store, path.join(state, 'commands'));
  f.invoke(['create', 'custom-agent-command', 'return 1;'], { overrides: runnerEnv });
  assert.equal(f.json(['show', 'custom-agent-command'], { overrides: runnerEnv }).registry.scope, 'project');
  assert.ok(fs.existsSync(path.join(state, 'commands/.events')));

  const legacySource = 'console.log("relocated legacy");';
  put(path.join(agent, 'commands/agent-legacy.mjs'), legacySource);
  assert.equal(f.invoke(['read', 'agent-legacy', '--global'], { overrides }).stdout.trim(), legacySource);
  assert.equal(snapshot(path.join(f.home, '.agent')), null);
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});

test('the global store follows a relocated HOME and the core test override', t => {
  const f = fixture(t);
  const home = path.join(f.root, 'relocated-home');
  fs.symlinkSync(f.home, home);
  const overrides = { HOME: home, AGENT_DIR: undefined, _TR_TEST_AGENT_DIR: undefined,
    TR_COMMAND_STORE: '', TR_PLUGIN_STATE_DIR: path.join(home, '.agent/skills/total-recall/plugin-state/custom') };
  const store = path.join(f.brain, 'plugin-state/custom/commands');
  assert.equal(f.json(['status'], { overrides }).store, store);
  f.invoke(['create', 'relocated-home-command', 'return 1;'], { overrides });
  assert.ok(fs.existsSync(path.join(store, '.events')));

  const testAgent = path.join(f.root, 'test-agent');
  assert.equal(f.json(['status'], { overrides: { ...overrides, _TR_TEST_AGENT_DIR: testAgent } }).store,
    path.join(testAgent, 'skills/total-recall/plugin-state/composable-cli/commands'));
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});

test('AGENT_DIR cannot designate a repository .agent as global, including through symlinks', t => {
  const f = fixture(t);
  const repoAgent = path.join(f.cwd, '.agent');
  const attempt = AGENT_DIR => f.json(['create', 'blocked-agent-dir', 'return 1;'], {
    overrides: { AGENT_DIR, TR_COMMAND_STORE: '' }, status: 1,
  });
  assert.match(attempt(repoAgent).error, /repository \.agent/);
  assert.equal(snapshot(repoAgent), null);

  put(path.join(repoAgent, 'keep'), 'unchanged');
  const before = snapshot(repoAgent);
  const alias = path.join(f.root, 'agent-alias');
  fs.symlinkSync(repoAgent, alias);
  assert.match(attempt(alias).error, /repository \.agent/);
  assert.deepEqual(snapshot(repoAgent), before);

  const project = path.join(f.root, 'brain-only-project');
  const projectAgent = path.join(project, '.agent');
  put(path.join(projectAgent, 'skills/total-recall/config/brain.json'), '{"project_id":"brain-only-project"}');
  const beforeProject = snapshot(projectAgent);
  assert.match(f.json(['create', 'blocked-agent-dir', 'return 1;'], {
    inRepo: project, overrides: { AGENT_DIR: projectAgent, TR_COMMAND_STORE: '' }, status: 1,
  }).error, /repository \.agent/);
  assert.deepEqual(snapshot(projectAgent), beforeProject);
  assert.equal(snapshot(path.join(f.home, '.agent')), null);
});
