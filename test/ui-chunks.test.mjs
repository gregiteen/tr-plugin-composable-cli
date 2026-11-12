import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
const operations = manifest.cli.subcommands.map(command => command.name);
const chunkDir = path.join(root, 'ui', 'chunks');
const ALLOWED_KEYS = ['type', 'plugin', 'id', 'title', 'description', 'timestamp', 'intents', 'surfaces', 'operations', 'data', 'panel'];

/** Strict reader for the chunk frontmatter subset: scalars, flow lists and block lists. */
function readChunk(file) {
  const text = fs.readFileSync(file, 'utf8');
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, `${path.basename(file)} has YAML frontmatter followed by a body`);
  const data = {};
  const raw = {};
  let listKey = null;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^  - (.+)$/);
    if (item) {
      assert.ok(listKey, `${path.basename(file)}: list item outside a list`);
      data[listKey].push(item[1]);
      continue;
    }
    const pair = line.match(/^([a-z_]+):(?: (.*))?$/);
    assert.ok(pair, `${path.basename(file)}: unreadable frontmatter line "${line}"`);
    const [, key, value] = pair;
    assert.ok(!(key in data), `${path.basename(file)}: duplicate key ${key}`);
    raw[key] = value;
    if (value === undefined) {
      data[key] = [];
      listKey = key;
    } else if (/^\[.*\]$/.test(value)) {
      data[key] = value.slice(1, -1).split(',').map(v => v.trim()).filter(Boolean);
      listKey = null;
    } else {
      data[key] = value;
      listKey = null;
    }
  }
  return { data, raw, body: match[2] };
}

const files = fs.readdirSync(chunkDir).filter(name => name.endsWith('.md')).sort();

test('every declared operation has exactly one chunk and every chunk names one declared operation', () => {
  assert.deepEqual(files.map(name => name.replace(/\.md$/, '')).sort(), [...operations].sort());
});

for (const name of files) {
  test(`chunk ${name} follows the ui-chunk:chunk contract`, () => {
    const { data, raw, body } = readChunk(path.join(chunkDir, name));
    assert.deepEqual(Object.keys(data).filter(key => !ALLOWED_KEYS.includes(key)), [], 'only contract keys');
    for (const key of ['schema_version', 'created', 'updated']) assert.ok(!(key in data), `no ${key}`);
    assert.equal(data.type, 'ui-chunk:chunk');
    assert.equal(data.plugin, manifest.id);
    assert.equal(data.id, name.replace(/\.md$/, ''));
    assert.ok(typeof data.title === 'string' && data.title.length > 0 && data.title.length <= 40, 'short title');
    assert.ok(typeof data.description === 'string' && data.description.length > 20, 'description');
    assert.equal(raw.timestamp, "'2026-11-08T08:12:00Z'");
    assert.ok(Array.isArray(data.intents) && data.intents.length > 0 && data.intents.every(i => i.length > 0), 'nonempty intents');
    assert.deepEqual(data.surfaces, ['page']);
    assert.ok(Array.isArray(data.operations) && data.operations.length > 0);
    for (const op of data.operations) assert.ok(operations.includes(op), `operation ${op} is declared in the manifest`);
    if ('data' in data) {
      assert.ok(Array.isArray(data.data) && data.data.length > 0 && data.data.length <= 24, 'at most 24 data paths');
      for (const entry of data.data) {
        const [op, pointer] = [entry.slice(0, entry.indexOf(':')), entry.slice(entry.indexOf(':') + 1)];
        assert.ok(data.operations.includes(op), `${entry} belongs to one of this chunk's operations`);
        assert.match(pointer, /^\/[A-Za-z0-9_*]+(\/[A-Za-z0-9_*]+)*$/, `${entry} is a JSON pointer path`);
      }
    }
    if ('panel' in data) {
      const element = manifest.ui.elements.find(e => e.id === data.panel);
      assert.ok(element, `panel ${data.panel} is a declared element`);
      assert.notEqual(element.kind, 'card', 'panel is a native non-card element');
    }
    assert.ok(body.startsWith('<'), 'body is raw HTML starting with <');
    assert.ok(!body.includes('```'), 'no fenced code');
    for (const banned of [/<script\b/i, /<form\b/i, /<input\b/i, /<button\b/i, /<select\b/i, /<textarea\b/i, /\son[a-z]+\s*=/i, /\sdata-bind/i, /\{\{/]) {
      assert.ok(!banned.test(body), `body has no ${banned}`);
    }
    assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(body), 'body uses design tokens, not literal colors');
    assert.match(body, /data-design-component="op-sheet"/);
  });
}

test('manifest names the native Home by string id and ships the design source', () => {
  assert.equal(manifest.ui.home, 'home');
  assert.equal(manifest.ui.design_tokens, 'DESIGN.md');
  const home = manifest.ui.elements.find(e => e.id === manifest.ui.home);
  assert.equal(home.kind, 'panel');
  assert.equal(home.module, 'ui/home.js');
  assert.ok(manifest.ui.elements.every(e => e.kind !== 'card'));
  assert.ok(fs.existsSync(path.join(root, 'DESIGN.md')));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.files.includes('DESIGN.md') && pkg.files.includes('ui/'));
});

test('Home panel is self-contained, token-only and declares every token it uses', () => {
  const source = fs.readFileSync(path.join(root, 'ui', 'home.js'), 'utf8');
  const home = manifest.ui.elements.find(e => e.id === 'home');
  assert.ok(!/^\s*import\s/m.test(source), 'imports nothing');
  assert.equal(source.match(/customElements\.define\(/g).length, 1);
  assert.ok(source.includes("customElements.define('tr-composable-cli-home'"));
  assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|\btransparent\b/.test(source), 'no literal colors');
  assert.ok(!/var\(--[a-z0-9-]+\s*,/.test(source), 'no var() fallbacks');
  const used = new Set([...source.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(m => m[1]));
  for (const token of used) assert.ok(home.tokens.includes(token.slice(2)), `${token} is declared`);
  const design = fs.readFileSync(path.join(root, 'DESIGN.md'), 'utf8');
  for (const token of home.tokens) {
    const name = token.replace(/^(color|spacing|radius)-/, '').replace(/^typography-([a-z]+)-.*/, '$1');
    assert.ok(design.includes(`  ${name}:`), `${token} has a DESIGN.md frontmatter source`);
  }
  for (const op of ['status', 'list', 'show', 'history', 'test', 'rollback', 'remove']) {
    assert.ok(source.includes(`'${op}'`), `Home performs ${op}`);
  }
  assert.ok(source.includes('Confirm remove'), 'remove needs a confirming click');
  assert.ok(source.includes('Unavailable'), 'explicit unavailable state');
});
