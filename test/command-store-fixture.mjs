import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pinnedHost = path.resolve(path.dirname(require.resolve('total-recall-brain/src/core/plugin-runner-child.mjs')), '../..');
export const packageRoot = path.resolve(process.env.TR_PACKAGE_ROOT || pinnedHost);
const hostSchema = JSON.parse(fs.readFileSync(path.join(packageRoot, 'metadata.plugin.schema.json'), 'utf8'));
export const providerHostSkip = hostSchema.properties.cli.properties.command_directories ? false :
  'Requires Total Recall core 2e7b97b0 or later. Set TR_PACKAGE_ROOT to a compatible checkout.';
const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));

function git(cwd, args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

export function fixture(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'command-store-')));
  const home = path.join(root, 'home');
  const brain = path.join(home, '.agent/skills/total-recall');
  const store = path.join(brain, 'isolated-store');
  fs.mkdirSync(home);
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  function repo(name, remote = 'git@example.test:org/project.git') {
    const cwd = path.join(root, name);
    fs.mkdirSync(cwd);
    git(cwd, ['init', '-q']);
    if (remote) git(cwd, ['remote', 'add', 'origin', remote]);
    return cwd;
  }
  const cwd = repo('primary');
  const env = { HOME: home, TR_COMMAND_STORE: store, TR_PLUGIN_ID: undefined, TR_PLUGIN_STATE_DIR: '', TR_NODE_ID: 'mini',
    TR_PLUGIN_CONFIG: '{}', TR_PACKAGE_ROOT: packageRoot, TR_PLUGIN_COMMAND_MODE: 'cli',
    AGENT_DIR: path.join(home, '.agent'), TR_RUNTIME_PLUGINS_DIR: path.join(brain, 'plugins') };

  function invoke(args, { inRepo = cwd, overrides = {}, status = 0, host = false,
    namespace = host ? 'command' : 'composable-cli', hostExecutable } = {}) {
    const entry = hostExecutable ? [] : host ? [path.join(packageRoot, 'bin/total-recall.mjs')] :
      [path.join(packageRoot, 'src/core/plugin-runner-child.mjs'), cli];
    const execution = spawnSync(hostExecutable || process.execPath, [...entry, namespace, ...args],
      { cwd: inRepo, env: { ...process.env, ...env, ...overrides }, encoding: 'utf8' });
    assert.equal(execution.status, status, execution.error?.message || execution.stderr || execution.stdout);
    return execution;
  }

  function discoverPlugin(dir = path.dirname(cli)) {
    fs.mkdirSync(env.TR_RUNTIME_PLUGINS_DIR, { recursive: true });
    fs.symlinkSync(dir, path.join(env.TR_RUNTIME_PLUGINS_DIR, 'composable-cli'), 'dir');
  }

  function json(args, options) {
    return JSON.parse(invoke([...args, '--json'], options).stdout);
  }

  function selectEnvironment() {
    const saved = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
    Object.assign(process.env, env);
    t.after(() => {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    });
  }
  return { root, home, brain, cwd, store, repo, invoke, json, discoverPlugin, selectEnvironment };
}

export function put(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  return file;
}

export function snapshot(dir) {
  if (!fs.existsSync(dir)) return null;
  return Object.fromEntries(fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .map(entry => {
      const file = path.join(entry.parentPath, entry.name);
      return [path.relative(dir, file), entry.isDirectory() ? null : entry.isSymbolicLink()
        ? fs.readlinkSync(file) : [fs.statSync(file).mode, fs.readFileSync(file).toString('base64')]];
    }));
}
