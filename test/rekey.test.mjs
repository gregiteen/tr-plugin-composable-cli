import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixture, put, snapshot } from './command-store-fixture.mjs';
import { projectIdentity } from '../src/project-identity.mjs';

function packageRepository(root, repository) {
  put(path.join(root, 'package.json'), JSON.stringify({ repository }));
}

function brainId(root, project_id) {
  put(path.join(root, '.agent/skills/total-recall/config/brain.json'), JSON.stringify({ project_id }));
}

test('a package-only deployment resolves checkout commands, including after release and sync', t => {
  const f = fixture(t);
  const deployment = path.join(f.root, 'deployment');
  packageRepository(f.cwd, 'https://wrong.example.test/other/project');
  packageRepository(deployment, 'git+https://EXAMPLE.test:443/org/project.git');
  assert.equal(projectIdentity(f.cwd), 'example.test/org/project');
  assert.equal(projectIdentity(deployment), projectIdentity(f.cwd));
  f.invoke(['create', 'from-checkout', 'return 42;', '--node', 'mini']);
  const options = { inRepo: deployment };
  assert.match(f.json(['show', 'from-checkout'], options).code, /return 42/);
  assert.equal(snapshot(path.join(deployment, '.agent')), null);

  brainId(deployment, 'different-deployment-id');
  packageRepository(deployment, { url: 'ssh://git@example.test/org/project.git' });
  const before = snapshot(path.join(deployment, '.agent'));
  assert.match(f.json(['show', 'from-checkout'], options).code, /return 42/);
  const { bundle } = f.json(['release']);
  const nodeStore = path.join(f.brain, 'node-store');
  const nodeOptions = { ...options, overrides: { TR_COMMAND_STORE: nodeStore } };
  assert.equal(f.json(['sync', bundle], nodeOptions).installed, 1);
  assert.match(f.json(['show', 'from-checkout'], nodeOptions).code, /return 42/);
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
  assert.deepEqual(snapshot(path.join(deployment, '.agent')), before);
});

test('rekey resumes cleanup after the target registry was committed', t => {
  const f = fixture(t);
  const prior = f.repo('prior', null);
  const options = { inRepo: prior };
  f.invoke(['create', 'recover-cmd', 'return 1;'], options);
  const oldDoc = path.join(f.json(['status'], options).scope.project, 'recover-cmd.md');
  const oldContents = fs.readFileSync(oldDoc);
  packageRepository(prior, 'https://example.test/org/project.git');
  assert.equal(f.json(['rekey'], options).moved, 1);

  // The old registry remains visible if interrupted after source cleanup but before its SSSS deletion.
  put(oldDoc, oldContents);
  const currentDir = f.json(['status']).scope.project;
  const target = snapshot(currentDir);
  assert.equal(f.json(['rekey'], options).moved, 1);
  assert.equal(fs.existsSync(oldDoc), false);
  assert.deepEqual(snapshot(currentDir), target);
  assert.equal(snapshot(path.join(prior, '.agent')), null);
});

test('rekey moves old brain and path owners into the canonical bucket exactly once', t => {
  const f = fixture(t);
  const deployment = path.join(f.root, 'deployment');
  brainId(deployment, 'old-brain-owner');
  const options = { inRepo: deployment };
  const oldDir = f.json(['status'], options).scope.project;
  f.invoke(['create', 'existing-cmd', 'return 1;', '--node', 'mini'], options);
  f.invoke(['update', 'existing-cmd', 'return 2;'], options);
  put(path.join(oldDir, 'existing-cmd.test.mjs'), 'export {};');
  const original = f.json(['show', 'existing-cmd'], options).registry;

  const pathOnly = f.repo('path-only', null);
  const pathOptions = { inRepo: pathOnly };
  const priorPath = projectIdentity(pathOnly);
  f.invoke(['create', 'path-cmd', 'return 3;'], pathOptions);
  packageRepository(pathOnly, 'https://example.test/org/project.git');
  packageRepository(deployment, { url: 'https://example.test/org/project.git' });
  const before = snapshot(path.join(deployment, '.agent'));
  f.discoverPlugin();
  assert.equal(f.json(['rekey', '--from', priorPath], { ...options, host: true }).moved, 2);
  const currentDir = f.json(['status']).scope.project;
  const current = f.json(['show', 'existing-cmd']).registry;
  assert.equal(current.project, 'example.test/org/project');
  for (const key of ['id', 'code_sha256', 'version', 'risk', 'nodes']) assert.deepEqual(current[key], original[key]);
  assert.equal(fs.readFileSync(path.join(currentDir, 'existing-cmd.test.mjs'), 'utf8'), 'export {};');
  assert.deepEqual(f.json(['history', 'existing-cmd']).versions, [1]);
  const history = path.join(currentDir, '.history/existing-cmd');
  const receipts = fs.readdirSync(history).filter(name => name.startsWith('rekey-'));
  assert.equal(receipts.length, 1);
  const receipt = JSON.parse(fs.readFileSync(path.join(history, receipts[0]), 'utf8'));
  assert.equal(receipt.from, 'old-brain-owner');
  assert.equal(receipt.to, current.project);
  assert.equal(fs.existsSync(path.join(oldDir, 'existing-cmd.mjs')), false);
  assert.equal(fs.existsSync(path.join(oldDir, 'existing-cmd.md')), false);
  assert.equal(f.json(['release']).commands, 2);
  const moved = snapshot(f.store);
  assert.equal(f.json(['rekey', '--from', priorPath], options).moved, 0);
  assert.deepEqual(snapshot(f.store), moved);
  assert.deepEqual(snapshot(path.join(deployment, '.agent')), before);
  assert.equal(snapshot(path.join(pathOnly, '.agent')), null);
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});

test('rekey deduplicates a compatible destination and preserves conflicting commands', t => {
  const f = fixture(t);
  const deployment = path.join(f.root, 'deployment');
  brainId(deployment, 'old-brain-owner');
  const options = { inRepo: deployment };
  const old = f.json(['status'], options).scope.project;
  f.invoke(['create', 'same-cmd', 'return 1;'], options);
  f.invoke(['create', 'same-cmd', 'return 1;']);
  const canonical = f.json(['show', 'same-cmd']).registry;
  f.invoke(['create', 'clash-cmd', 'return 1;'], options);
  f.invoke(['create', 'clash-cmd', 'return 2;']);
  packageRepository(deployment, 'https://example.test/org/project.git');
  const before = snapshot(path.join(deployment, '.agent'));
  const result = f.json(['rekey'], { ...options, status: 1 });
  assert.equal(result.moved, 1);
  assert.match(result.errors[0].error, /conflict/i);
  assert.equal(result.errors[0].name, 'clash-cmd');
  assert.equal(f.json(['show', 'same-cmd']).registry.id, canonical.id);
  assert.equal(fs.existsSync(path.join(old, 'same-cmd.md')), false);
  assert.match(fs.readFileSync(path.join(old, 'clash-cmd.mjs'), 'utf8'), /return 1/);
  assert.match(f.json(['show', 'clash-cmd']).code, /return 2/);
  assert.deepEqual(snapshot(path.join(deployment, '.agent')), before);
  assert.equal(snapshot(path.join(f.cwd, '.agent')), null);
});
