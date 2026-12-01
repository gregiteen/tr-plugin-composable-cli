import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fixture, put, snapshot } from './command-store-fixture.mjs';
import { resolveStoreCommand } from '../src/store.mjs';

const sha = value => createHash('sha256').update(value).digest('hex');

test('release and sync round-trip verified UTF-8 files and select by node', t => {
  const f = fixture(t);
  const g = fixture(t);
  g.selectEnvironment();
  const agent = path.join(g.cwd, '.agent');
  f.invoke(['create', 'open', 'return "café";', '--global']);
  f.invoke(['create', 'bounded', 'return 2;', '--node', 'cloud', '--node', 'laptop']);
  put(path.join(f.store, 'global/open.test.mjs'), 'export {};');
  const release = f.json(['release']);
  assert.equal(release.published, false);
  assert.equal(release.commands, 2);
  assert.equal(release.bundle, path.join(f.store, 'releases/commands.bundle.json'));
  const { bundle_sha256, ...payload } = JSON.parse(fs.readFileSync(release.bundle, 'utf8'));
  assert.equal(bundle_sha256, sha(JSON.stringify(payload)));
  assert.equal(release.bundle_sha256, bundle_sha256);
  for (const command of payload.commands) {
    for (const [file, content] of Object.entries(command.files)) assert.equal(command.sha256[file], sha(content));
  }

  const installed = g.json(['sync', release.bundle, '--node', 'cloud', '--sha256', release.bundle_sha256]);
  assert.equal(installed.installed, 2);
  assert.equal(installed.node, 'cloud');
  const generation = fs.realpathSync(path.join(g.store, 'released'));
  const open = resolveStoreCommand('open', { cwd: g.cwd });
  assert.equal(path.dirname(open.path), path.join(generation, 'global'));
  assert.equal(fs.statSync(open.path).mode & 0o777, 0o444);
  for (const file of ['open.md', 'open.test.mjs']) assert.equal(fs.statSync(path.join(generation, 'global', file)).mode & 0o777, 0o444);
  assert.match(g.invoke(['read', 'open', '--global']).stdout, /café/);
  assert.equal(resolveStoreCommand('bounded', { cwd: g.cwd }).path, null);
  assert.ok(resolveStoreCommand('bounded', { cwd: g.cwd, node: 'cloud' }).path);

  g.invoke(['create', 'open', 'return "local";', '--global']);
  assert.match(g.invoke(['read', 'open', '--global']).stdout, /local/);
  g.invoke(['remove', 'open', '--global']);
  assert.match(g.invoke(['read', 'open', '--global']).stdout, /café/);
  assert.equal(g.json(['sync', release.bundle]).installed, 1);
  assert.notEqual(fs.realpathSync(path.join(g.store, 'released')), generation);
  assert.equal(resolveStoreCommand('bounded', { cwd: g.cwd, node: 'cloud' }).path, null);
  assert.equal(snapshot(agent), null);
});

test('file and bundle digest failures preserve the active release, including failures on untargeted files', t => {
  const f = fixture(t);
  const g = fixture(t);
  f.invoke(['create', 'open', 'return 1;', '--global']);
  f.invoke(['create', 'other-node', 'return 2;', '--global', '--node', 'cloud']);
  const { bundle } = f.json(['release']);
  g.json(['sync', bundle]);
  const pointer = path.join(g.store, 'released');
  const before = fs.readlinkSync(pointer);
  const files = snapshot(fs.realpathSync(pointer));
  assert.match(g.json(['sync', bundle, '--sha256', '0'.repeat(64)], { status: 1 }).error, /bundle SHA-256 mismatch/);

  const { bundle_sha256, ...payload } = JSON.parse(fs.readFileSync(bundle, 'utf8'));
  const tampered = put(path.join(f.root, 'tampered.json'), JSON.stringify({ ...payload, bundle_sha256: '0'.repeat(64) }));
  assert.match(g.json(['sync', tampered], { status: 1 }).error, /bundle SHA-256 mismatch/);
  payload.commands.find(item => item.metadata.name === 'other-node').files['other-node.mjs'] += '\n// tampered';
  put(tampered, JSON.stringify({ ...payload, bundle_sha256: sha(JSON.stringify(payload)) }));
  assert.match(g.json(['sync', tampered], { status: 1 }).error, /file SHA-256 mismatch/);
  assert.equal(fs.readlinkSync(pointer), before);
  assert.deepEqual(snapshot(fs.realpathSync(pointer)), files);
  assert.equal(fs.readdirSync(g.store).some(file => file.startsWith('.sync-')), false);
  assert.equal(snapshot(path.join(g.cwd, '.agent')), null);
});

test('commands registered off the home node remain locally available and carry released:false', t => {
  const f = fixture(t);
  const overrides = { TR_PLUGIN_CONFIG: JSON.stringify({ home_node: 'home' }), TR_NODE_ID: 'edge' };
  f.invoke(['create', 'local', 'return 14;'], { overrides });
  assert.equal(f.json(['show', 'local'], { overrides }).registry.released, false);
  f.invoke(['update', 'local', 'return 15;'], { overrides });
  assert.equal(f.json(['show', 'local'], { overrides }).registry.released, false);
  assert.match(f.invoke(['read', 'local'], { overrides }).stdout, /return 15/);
});
