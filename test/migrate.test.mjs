import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fixture, put, snapshot } from './command-store-fixture.mjs';

test('migration previews and imports all legacy locations plus registered repos with no repository writes', t => {
  const f = fixture(t);
  const agent = path.join(f.cwd, '.agent');
  const homeAgent = path.join(f.home, '.agent');
  const another = f.repo('registered', 'https://example.test/org/registered');
  put(path.join(f.brain, 'config/project-registry.json'), JSON.stringify([{ path: another }]));
  put(path.join(agent, 'skills/total-recall/config/brain.json'), '{"project_id":"current-project"}');
  put(path.join(f.brain, 'groups/team.md'), '---\nmembers: [current-project]\n---\n');
  const files = [
    path.join(agent, 'commands/project-only.mjs'),
    path.join(another, '.agent/commands/registered-only.mjs'),
    path.join(homeAgent, 'commands/groups/team/group-only.mjs'),
    path.join(homeAgent, 'commands/global-only.mjs'),
    path.join(f.brain, 'integrations/integration-only.mjs'),
  ];
  files.forEach((file, i) => put(file, `// @risk read\nexport default () => ${i};\n`));
  put(path.join(agent, 'commands/project-only.test.mjs'), 'export {};');
  put(path.join(agent, 'commands/.history/project-only/v1.mjs'), '// old source');
  const before = snapshot(agent);
  const registeredBefore = snapshot(path.join(another, '.agent'));

  const preview = f.json(['migrate', '--dry-run', '--remove-legacy']);
  assert.equal(preview.imported, 5);
  assert.deepEqual(preview.removed, []);
  assert.equal(snapshot(f.store), null);
  const result = f.json(['migrate']);
  assert.equal(result.imported, 5);
  assert.deepEqual(result.errors, []);
  const project = f.json(['show', 'project-only']);
  assert.equal(project.registry.project, 'example.test/org/project');
  assert.equal(project.registry.risk, 'read');
  assert.equal(project.registry.migrated_from, files[0]);
  assert.equal(f.json(['show', 'group-only', '--group', 'team']).registry.group, 'team');
  assert.equal(f.json(['show', 'integration-only', '--global']).registry.scope, 'global');
  assert.equal(f.json(['show', 'registered-only'], { inRepo: another }).registry.project, 'example.test/org/registered');
  assert.equal(f.json(['test-path', 'project-only']).ok, true);
  assert.deepEqual(f.json(['history', 'project-only']).versions, [1]);
  const bucket = f.json(['status']).scope.project;
  const journal = JSON.parse(fs.readFileSync(path.join(bucket, '.history/project-only/migrations.json'), 'utf8'));
  assert.equal(journal[0].path, files[0]);
  assert.equal(journal[0].sha256, project.registry.code_sha256);
  assert.ok(Number.isFinite(Date.parse(journal[0].at)));
  const afterFirst = snapshot(f.store);
  const repeat = f.json(['migrate']);
  assert.equal(repeat.imported, 0);
  assert.equal(repeat.skipped, 5);
  assert.deepEqual(snapshot(f.store), afterFirst);
  assert.deepEqual(snapshot(agent), before);
  assert.deepEqual(snapshot(path.join(another, '.agent')), registeredBefore);
});

test('migration compares registry timestamps before mtime and archives each losing source once', t => {
  const f = fixture(t);
  const global = put(path.join(f.home, '.agent/commands/collision.mjs'), 'export default "old";');
  const integration = put(path.join(f.brain, 'integrations/collision.mjs'), 'export default "new";');
  put(integration.replace(/\.mjs$/, '.md'), '---\ntype: cli_command\nname: collision\nupdated: 2020-01-01T00:00:00Z\n---\n');
  fs.utimesSync(global, new Date('2010-01-01'), new Date('2010-01-01'));
  fs.utimesSync(integration, new Date('2000-01-01'), new Date('2000-01-01'));
  const result = f.json(['migrate', '--remove-legacy']);
  assert.equal(result.conflicts.length, 1);
  assert.equal(result.conflicts[0].path, integration);
  assert.match(f.json(['show', 'collision', '--global']).code, /"new"/);
  const archive = path.join(f.store, 'global/.history/collision', `v${result.conflicts[0].version}.mjs`);
  assert.equal(fs.readFileSync(archive, 'utf8'), 'export default "old";');
  assert.ok(fs.existsSync(global));
  assert.equal(fs.existsSync(integration), false);
  assert.deepEqual(f.json(['migrate']).conflicts, []);
});

test('migration removes safe legacy folders by request and retains incomplete folders', t => {
  const f = fixture(t);
  const desired = put(path.join(f.cwd, '.agent/commands/ready.mjs'), 'export default 1;');
  const blocked = put(path.join(f.cwd, '.agent/commands/help.mjs'), 'export default 2;');
  assert.ok(fs.existsSync(desired));
  const retained = f.json(['migrate', '--remove-legacy'], { status: 1 });
  assert.equal(retained.errors.length, 1);
  assert.deepEqual(retained.removed, []);
  assert.ok(fs.existsSync(desired));
  assert.ok(fs.existsSync(blocked));
  fs.unlinkSync(blocked);
  put(path.join(path.dirname(desired), 'reports/ready.log'), 'legacy report');
  const result = f.json(['migrate', '--remove-legacy']);
  assert.deepEqual(result.removed, [path.dirname(desired)]);
  assert.equal(fs.existsSync(path.dirname(desired)), false);
  const archive = createHash('sha256').update(path.dirname(desired)).digest('hex');
  assert.equal(fs.readFileSync(path.join(f.store, '.legacy', archive, 'reports/ready.log'), 'utf8'), 'legacy report');
  assert.match(f.invoke(['read', 'ready']).stdout, /export default 1/);
});

test('migration removes a project folder reached through a shared .agent link but never a linked commands folder', t => {
  const f = fixture(t);
  const shared = path.join(f.root, 'shared-brain/.agent');
  put(path.join(shared, 'commands/linked.mjs'), 'export default "linked";');
  put(path.join(shared, 'skills/keep.md'), 'skill');
  fs.symlinkSync(shared, path.join(f.cwd, '.agent'), 'dir');
  const result = f.json(['migrate', '--remove-legacy']);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.removed, [path.join(f.cwd, '.agent/commands')]);
  assert.equal(fs.existsSync(path.join(shared, 'commands')), false);
  assert.equal(fs.readFileSync(path.join(shared, 'skills/keep.md'), 'utf8'), 'skill');
  assert.match(f.invoke(['read', 'linked']).stdout, /"linked"/);

  const other = f.repo('other', 'https://example.test/org/other');
  const elsewhere = path.join(f.root, 'elsewhere');
  put(path.join(elsewhere, 'kept.mjs'), 'export default "kept";');
  fs.mkdirSync(path.join(other, '.agent'));
  fs.symlinkSync(elsewhere, path.join(other, '.agent/commands'), 'dir');
  const linked = f.json(['migrate', '--remove-legacy'], { inRepo: other });
  assert.equal(linked.removed.includes(path.join(other, '.agent/commands')), false);
  assert.ok(fs.lstatSync(path.join(other, '.agent/commands')).isSymbolicLink());
  assert.ok(fs.existsSync(path.join(elsewhere, 'kept.mjs')));
});

test('migration leaves native integration documents in place alongside imported command modules', t => {
  const f = fixture(t);
  const source = put(path.join(f.brain, 'integrations', 'integration-helper.mjs'), 'export default 1;');
  const record = put(path.join(f.brain, 'integrations', 'service.md'), '---\ntype: integration\n---\n');
  const result = f.json(['migrate', '--remove-legacy']);
  assert.equal(result.imported, 1);
  assert.deepEqual(result.removed, []);
  assert.ok(fs.existsSync(source) && fs.existsSync(record));
});
