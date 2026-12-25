import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './command-store-fixture.mjs';
import { pluginVersion } from '../src/enrich.mjs';

const plugin = { host: true, namespace: 'composable-cli', overrides: { TR_COMMAND_NO_COMPILE: '1' } };

test('composable-cli status returns real version, inventory counts, release state, health, and predictions', t => {
  const f = fixture(t);
  f.discoverPlugin();
  f.invoke(['create', 'status-demo', 'return 1;', '--description', 'Demo status command', '--risk', 'read'], plugin);

  const status = f.json(['status'], plugin);
  assert.equal(status.ok, true);
  assert.equal(status.plugin, 'composable-cli');
  assert.equal(status.version, pluginVersion());
  assert.ok(typeof status.node === 'string' && status.node.length > 0);
  assert.equal(status.summary.total, 1);
  assert.equal(status.summary.by_scope.project, 1);
  assert.equal(status.summary.by_risk.read, 1);
  assert.equal(status.summary.without_tests, 1);
  assert.equal(status.release.bundle_exists, false);
  assert.ok(Array.isArray(status.predictions) && status.predictions.length > 0);

  const text = f.invoke(['status'], plugin).stdout;
  assert.match(text, new RegExp(`Composable CLI v${pluginVersion().replaceAll('.', '\\.')}`));
  assert.match(text, /Inventory: 1 total/);
  assert.match(text, /Predicted next actions:/);
});

test('composable-cli create, show, update, history, test, and remove return rich JSON telemetry and predictions', t => {
  const f = fixture(t);
  f.discoverPlugin();

  const created = f.json([
    'create', 'rich-cmd', 'return 42;',
    '--description', 'Rich response test command',
    '--risk', 'read',
    '--test', 'assert.equal(await run([]), 42);',
  ], plugin);
  assert.equal(created.ok, true);
  assert.equal(created.action, 'create');
  assert.equal(created.version, 1);
  assert.equal(created.has_test, true);
  assert.equal(created.digest_match, true);
  assert.equal(created.health, 'healthy');
  assert.ok(Array.isArray(created.predictions) && created.predictions.some(p => p.command.includes('test rich-cmd')));

  const shown = f.json(['show', 'rich-cmd'], plugin);
  assert.equal(shown.ok, true);
  assert.equal(shown.metrics.digest_match, true);
  assert.ok(shown.metrics.line_count > 0);
  assert.equal(shown.test.has_test, true);
  assert.equal(shown.health, 'healthy');
  assert.ok(Array.isArray(shown.predictions) && shown.predictions.length > 0);

  const tested = f.json(['test', 'rich-cmd'], plugin);
  assert.equal(tested.ok, true);
  assert.equal(tested.status, 'passed');
  assert.equal(typeof tested.duration_ms, 'number');
  assert.equal(tested.command, 'total-recall rich-cmd');
  assert.ok(Array.isArray(tested.predictions) && tested.predictions.length > 0);

  const updated = f.json(['update', 'rich-cmd', 'return 99;'], plugin);
  assert.equal(updated.ok, true);
  assert.equal(updated.action, 'update');
  assert.equal(updated.previous_version, 1);
  assert.equal(updated.version, 2);

  const hist = f.json(['history', 'rich-cmd'], plugin);
  assert.equal(hist.ok, true);
  assert.equal(hist.current_version, 2);
  assert.deepEqual(hist.versions, [1]);
  assert.equal(hist.count, 1);
  assert.equal(hist.snapshots.length, 1);
  assert.ok(hist.snapshots[0].sha256);
  assert.ok(Array.isArray(hist.predictions) && hist.predictions.some(p => p.command.includes('rollback rich-cmd 1')));

  const removed = f.json(['remove', 'rich-cmd'], plugin);
  assert.equal(removed.ok, true);
  assert.equal(removed.action, 'remove');
  assert.equal(removed.previous_version, 2);
  assert.ok(Array.isArray(removed.predictions) && removed.predictions.length > 0);
});
