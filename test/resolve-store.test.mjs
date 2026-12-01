import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixture, providerHostSkip, put, snapshot } from './command-store-fixture.mjs';
import { resolveCommand, getCommandTargets, shadowWarning } from '../src/resolve.mjs';
import { resolveStoreCommand, storeCommandDirectories } from '../src/store.mjs';
import { commandList } from '../src/command.mjs';
import { tr } from '../src/compose.mjs';

test('store scope is determined by owner metadata and Git identity, with isolated same-name commands', t => {
  const f = fixture(t);
  f.selectEnvironment();
  const sameOwner = f.repo('another-checkout', 'https://example.test/org/project');
  const otherOwner = f.repo('other-owner', 'https://example.test/org/different');
  f.invoke(['create', 'shared', 'return "global";', '--global']);
  put(path.join(f.brain, 'groups/team.md'), '---\nmembers: [example.test/org/project]\n---\n');
  f.invoke(['create', 'shared', 'return "group";', '--group', 'team']);
  f.invoke(['create', 'shared', 'return "project";']);
  f.invoke(['create', 'shared', 'return "other";'], { inRepo: otherOwner });
  assert.match(f.invoke(['read', 'shared'], { inRepo: sameOwner }).stdout, /"project"/);
  assert.match(f.invoke(['read', 'shared'], { inRepo: otherOwner }).stdout, /"other"/);
  assert.deepEqual(getCommandTargets({ cwd: sameOwner }).map(target => target.scope), ['project', 'group', 'global']);
  const missing = f.json(['create', 'not-member', 'return 0;', '--group', 'team'], { inRepo: otherOwner, status: 1 });
  assert.match(missing.error, /not a member/);

  // The canonical-looking project bucket does not override the document's owner.
  const current = resolveStoreCommand('shared', { cwd: sameOwner });
  const document = current.path.replace(/\.mjs$/, '.md');
  fs.writeFileSync(document, fs.readFileSync(document, 'utf8').replace('example.test/org/project', 'example.test/org/foreign'));
  assert.equal(resolveCommand('shared', { cwd: sameOwner }).scope, 'group');
  assert.equal(resolveCommand('shared', { cwd: f.repo('third-owner', 'https://example.test/org/neither') }).scope, 'global');
});

test('per-command node metadata applies to discovery and resolution independently of other bucket members', t => {
  const f = fixture(t);
  f.selectEnvironment();
  f.invoke(['create', 'limited', 'return 1;', '--node', 'cloud', '--node', 'laptop']);
  f.invoke(['create', 'open', 'return 0;']);
  const eligible = storeCommandDirectories(f.cwd);
  assert.deepEqual(eligible, [{
    scope: 'project',
    dir: path.dirname(resolveStoreCommand('open', { cwd: f.cwd }).path),
    names: new Set(['open']),
  }]);
  assert.deepEqual(commandList(eligible).map(item => item.name), ['open']);
  assert.equal(resolveStoreCommand('limited', { cwd: f.cwd }).path, null);
  assert.equal(f.json(['show', 'limited'], { status: 1 }).ok, false);
  assert.ok(resolveStoreCommand('limited', { cwd: f.cwd, node: 'cloud' }).path);
  f.invoke(['update', 'limited', 'return 2;', '--node', 'mini']);
  assert.match(f.invoke(['read', 'limited']).stdout, /return 2/);
});

test('core dispatches store-only commands through the declared directory provider', { skip: providerHostSkip }, t => {
  const f = fixture(t);
  const pluginDir = path.join(f.root, 'plugin');
  fs.mkdirSync(pluginDir);
  for (const file of ['plugin.json', 'cli.mjs', 'src']) {
    fs.cpSync(new URL(`../${file}`, import.meta.url), path.join(pluginDir, file), { recursive: true });
  }
  f.discoverPlugin(pluginDir);
  const host = { host: true, overrides: { TR_PACKAGE_ROOT: undefined } };
  f.invoke(['create', 'store-example', 'console.log(args.join(" "));', '--risk', 'read', '--description', 'Provider fixture'], host);
  f.invoke(['create', 'store-other-node', 'throw Error("wrong node");', '--node', 'cloud'], host);
  f.invoke(['create', 'store-gated', 'throw Error("missing risk gate");', '--risk', 'money'], host);
  f.invoke(['create', 'store-v2', 'export const meta = { risk: "read" };\nexport default () => "uses v2 context";'], host);
  const { scope: { project } } = f.json(['status'], host);
  put(path.join(project, 'store-unregistered.mjs'), 'throw Error("unregistered source");');

  const help = f.invoke(['--help'], { ...host, namespace: 'store-example' });
  assert.match(help.stdout, /^total-recall store-example — Provider fixture\b/);
  assert.ok(help.stdout.includes(path.join(project, 'store-example.mjs')));
  assert.equal(help.stderr, '');
  const result = f.invoke(['provider', 'dispatch'], { ...host, namespace: 'store-example' });
  assert.equal(result.stdout, 'provider dispatch\n');
  assert.equal(result.stderr, '');
  for (const namespace of ['store-other-node', 'store-unregistered', 'store-gated', 'store-v2']) {
    const hidden = f.invoke([], { ...host, namespace, status: 1 });
    assert.match(hidden.stderr, new RegExp(`Unknown command: ${namespace}\\b`));
  }
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
  assert.equal(snapshot(path.join(f.home, '.agent/commands')), null);
});

test('store-only skill-config commands use the running host runtime', { skip: providerHostSkip }, t => {
  const f = fixture(t);
  f.discoverPlugin();
  const agent = path.join(f.cwd, '.agent');
  put(path.join(agent, 'skills/quality/core/config.schema.json'), '{"type":"object","properties":{}}');
  const before = snapshot(agent);
  const host = { host: true };
  f.invoke(['create', 'quality', '--config-for-skill', 'quality'], host);
  const help = f.invoke(['help'], { ...host, namespace: 'quality' });
  assert.match(help.stdout, /total-recall quality config/);
  assert.equal(help.stderr, '');
  assert.deepEqual(snapshot(agent), before);
});

test('scope order preserves legacy precedence and warns once when fallback is used', t => {
  const f = fixture(t);
  f.selectEnvironment();
  const notices = [];
  const previous = console.error;
  console.error = text => notices.push(text);
  t.after(() => { console.error = previous; });
  const legacy = put(path.join(f.cwd, '.agent/commands/tier.mjs'), 'export default "legacy";');
  f.invoke(['create', 'tier', 'return "global";', '--global']);
  assert.equal(resolveCommand('tier', { cwd: f.cwd }).path, legacy);
  assert.equal(resolveCommand('tier', { cwd: f.cwd }).path, legacy);
  assert.equal(notices.filter(notice => notice.includes('legacy command folder')).length, 1);
  const before = snapshot(path.join(f.cwd, '.agent'));
  assert.match(f.invoke(['create', 'tier', 'return "local";']).stderr,
    /Warning: 'tier' exists in scope 'global' but will be shadowed by a higher-priority scope\./);
  assert.notEqual(resolveCommand('tier', { cwd: f.cwd }).path, legacy);
  assert.equal(shadowWarning('help'), "'help' is a built-in Total Recall command; a custom command with that name could never run.");
  const builtin = f.invoke(['create', 'help', 'return 0;'], { status: 2 });
  assert.equal(builtin.stderr.trim(), "Error: 'help' is a built-in Total Recall command; a custom command with that name could never run.");
  assert.deepEqual(snapshot(path.join(f.cwd, '.agent')), before);
});

test('composing a migrated v2 command still requires --yes for a gated risk class', async t => {
  const f = fixture(t);
  f.selectEnvironment();
  const cwd = process.cwd();
  const exitCode = process.exitCode;
  process.chdir(f.cwd);
  t.after(() => { process.chdir(cwd); process.exitCode = exitCode; });
  put(path.join(f.cwd, '.agent/commands/gated-sample.mjs'), `
// @risk money
export const meta = { name: 'gated-sample', risk: 'money', version: 2 };
export default async function main(args, { dryRun }) {
  return { data: dryRun ? 'plan' : 'executed' };
}
`);
  f.json(['migrate']);
  const result = await tr('gated-sample', [], { json: false });
  assert.equal(result.exitCode, 3);
  assert.equal(result.data.plan, 'plan');
  process.exitCode = exitCode;
  const confirmed = await tr('gated-sample', ['--yes'], { json: false });
  assert.equal(confirmed.exitCode, 0);
  assert.equal(confirmed.data, 'executed');
});
