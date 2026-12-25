/**
 * Rich CLI response telemetry, health diagnostics, and next-action predictions
 * for Composable CLI (`tr-plugin-composable-cli`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { commandList } from './command.mjs';
import { readRegistry, listHistory } from './registry.mjs';
import { getCommandTargets, legacyCommandTargets } from './resolve.mjs';
import { storeRoot } from './store-paths.mjs';
import { groupIds, nodeId, projectIdentity, releasedGeneration } from './store.mjs';

let cachedVersion = null;
export function pluginVersion() {
  if (cachedVersion) return cachedVersion;
  try {
    const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    cachedVersion = pkg.version || '0.0.0';
  } catch {
    cachedVersion = '0.0.0';
  }
  return cachedVersion;
}

function sha256Text(text) {
  return createHash('sha256').update(text).digest('hex');
}

function scopeFlag(scope, group) {
  if (scope === 'global') return ' --global';
  if (scope === 'group' && group) return ` --group ${group}`;
  return '';
}

function groupFromPath(filePath) {
  const parts = String(filePath || '').split(/[\\/]+/);
  const idx = parts.lastIndexOf('groups');
  return idx >= 0 && parts[idx + 1] ? parts[idx + 1] : null;
}

export function inspectCommand(item, allItems = []) {
  const dir = path.dirname(item.path);
  const doc = readRegistry(item.name, dir);
  let sizeBytes = 0;
  let lineCount = 0;
  let codeSha256 = null;
  let mtime = null;
  try {
    const stat = fs.statSync(item.path);
    sizeBytes = stat.size;
    mtime = stat.mtime.toISOString();
    const src = fs.readFileSync(item.path, 'utf8');
    lineCount = src.length ? src.split(/\r?\n/).length : 0;
    codeSha256 = sha256Text(src);
  } catch { /* unreadable file handled gracefully */ }

  const testPath = path.join(dir, `${item.name}.test.mjs`);
  const hasTest = fs.existsSync(testPath);
  const historyVersions = listHistory(item.name, dir);
  const shadows = allItems
    .filter(other => other.name === item.name && other.path !== item.path)
    .map(other => ({ scope: other.scope, path: other.path }));

  const registrySha = doc?.code_sha256 || null;
  const digestMatch = registrySha && codeSha256 ? registrySha === codeSha256 : null;
  const released = doc?.released === undefined ? true : Boolean(doc.released);
  const group = doc?.group || (item.scope === 'group' ? groupFromPath(item.path) : null);

  const warnings = [];
  if (!doc) warnings.push('Missing sibling SSSS registry document (.md)');
  if (digestMatch === false) warnings.push('Source SHA-256 differs from registry digest');
  if (!item.description) warnings.push('Missing description');
  if (!hasTest) warnings.push('No companion .test.mjs file');
  if (!released) warnings.push('Not yet released to mesh bundle');
  if (shadows.length) warnings.push(`Shadows or collides with ${shadows.length} other registration(s)`);

  let health = 'healthy';
  if (digestMatch === false) health = 'digest_mismatch';
  else if (!doc) health = 'unregistered';
  else if (!released) health = 'unreleased';
  else if (!hasTest) health = 'untested';

  const flag = scopeFlag(item.scope, group);
  const predictions = [];
  if (digestMatch === false) {
    predictions.push({
      command: `total-recall composable-cli show ${item.name}${flag} --json`,
      reason: 'Inspect source/registry SHA-256 mismatch and re-save or update command',
      priority: 'high',
      confidence: 0.95,
    });
  }
  if (hasTest) {
    predictions.push({
      command: `total-recall composable-cli test ${item.name}${flag} --json`,
      reason: 'Run companion node:test suite for this command',
      priority: 'medium',
      confidence: 0.90,
    });
  } else {
    predictions.push({
      command: `total-recall composable-cli show ${item.name}${flag} --json`,
      reason: 'Inspect command and add a companion --test check',
      priority: 'medium',
      confidence: 0.82,
    });
  }
  if (!released) {
    predictions.push({
      command: 'total-recall composable-cli mesh-sync --json',
      reason: 'Release and sync local command changes across online mesh peers',
      priority: 'high',
      confidence: 0.92,
    });
  }
  if (historyVersions.length) {
    predictions.push({
      command: `total-recall composable-cli history ${item.name}${flag} --json`,
      reason: `Inspect ${historyVersions.length} archived version snapshot(s)`,
      priority: 'low',
      confidence: 0.72,
    });
  }

  return {
    ...item,
    command: `total-recall ${item.name}`,
    group,
    version: doc?.version ?? null,
    author: doc?.author ?? null,
    source: doc?.source ?? null,
    created: doc?.created ?? null,
    updated: doc?.updated ?? mtime,
    released,
    background_allowed: Boolean(doc?.background_allowed),
    nodes: doc?.nodes ?? null,
    size_bytes: sizeBytes,
    line_count: lineCount,
    code_sha256: codeSha256,
    registry_sha256: registrySha,
    digest_match: digestMatch,
    has_registry: Boolean(doc),
    has_test: hasTest,
    test_path: hasTest ? testPath : null,
    history_versions: historyVersions,
    history_count: historyVersions.length,
    shadows,
    health,
    warnings,
    predictions,
  };
}

export function inspectHistorySnapshots(name, dir, versions = []) {
  return versions.map(version => {
    const file = path.join(dir, '.history', name, `v${version}.mjs`);
    let sizeBytes = 0;
    let mtime = null;
    let sha256 = null;
    try {
      const stat = fs.statSync(file);
      sizeBytes = stat.size;
      mtime = stat.mtime.toISOString();
      sha256 = sha256Text(fs.readFileSync(file, 'utf8'));
    } catch { /* ignore unreadable snapshot */ }
    return { version, path: file, size_bytes: sizeBytes, mtime, sha256 };
  });
}

export function inspectReleaseState(root = storeRoot()) {
  const bundlePath = path.join(root, 'releases', 'commands.bundle.json');
  const generation = releasedGeneration(root);
  const state = {
    bundle_exists: false,
    bundle_path: bundlePath,
    bundle_sha256: null,
    bundle_commands: 0,
    bundle_created: null,
    bundle_source_node: null,
    released_generation: generation ? path.basename(generation) : null,
  };
  if (fs.existsSync(bundlePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
      state.bundle_exists = true;
      state.bundle_sha256 = parsed.bundle_sha256 || null;
      state.bundle_commands = Array.isArray(parsed.commands) ? parsed.commands.length : 0;
      state.bundle_created = parsed.created || null;
      state.bundle_source_node = parsed.source_node || null;
    } catch { /* ignore corrupt bundle */ }
  }
  return state;
}

export function buildStatusPayload({ implemented, projectDir, globalDir, cwd = process.cwd() }) {
  const root = storeRoot();
  const project = projectIdentity(cwd);
  const groups = groupIds(cwd, project);
  const targets = getCommandTargets({ cwd });
  const rawItems = commandList(targets);
  const enriched = rawItems.map(item => inspectCommand(item, rawItems));
  const release = inspectReleaseState(root);
  const legacyTargets = legacyCommandTargets({ cwd })
    .filter(t => fs.existsSync(t.dir) && fs.readdirSync(t.dir).some(f => f.endsWith('.mjs')))
    .map(t => ({ scope: t.scope, dir: t.dir }));

  const byScope = {};
  const byRisk = {};
  const byHealth = {};
  let withTests = 0;
  let withHistory = 0;
  let unreleased = 0;
  let shadowed = 0;
  let digestMismatches = 0;
  let missingDescriptions = 0;

  for (const item of enriched) {
    byScope[item.scope] = (byScope[item.scope] || 0) + 1;
    const riskKey = item.risk || 'undeclared';
    byRisk[riskKey] = (byRisk[riskKey] || 0) + 1;
    byHealth[item.health] = (byHealth[item.health] || 0) + 1;
    if (item.has_test) withTests += 1;
    if (item.history_count > 0) withHistory += 1;
    if (!item.released) unreleased += 1;
    if (item.shadows.length > 0) shadowed += 1;
    if (item.digest_match === false) digestMismatches += 1;
    if (!item.description) missingDescriptions += 1;
  }

  const withoutTests = enriched.length - withTests;
  const warnings = [];
  if (digestMismatches > 0) warnings.push(`${digestMismatches} command(s) have source/registry SHA-256 mismatch`);
  if (unreleased > 0) warnings.push(`${unreleased} command(s) are unreleased on this node`);
  if (legacyTargets.length > 0) warnings.push(`${legacyTargets.length} legacy command folder(s) contain unmigrated commands`);
  if (shadowed > 0) warnings.push(`${shadowed} command registration(s) shadow or collide across scopes`);
  if (missingDescriptions > 0) warnings.push(`${missingDescriptions} command(s) lack a description`);

  const predictions = [];
  if (digestMismatches > 0) {
    const first = enriched.find(i => i.digest_match === false);
    predictions.push({
      command: `total-recall composable-cli show ${first.name}${scopeFlag(first.scope, first.group)} --json`,
      reason: `Inspect digest mismatch on '${first.name}'`,
      priority: 'high',
      confidence: 0.95,
    });
  }
  if (unreleased > 0 || (enriched.length > 0 && !release.bundle_exists)) {
    predictions.push({
      command: 'total-recall composable-cli mesh-sync --json',
      reason: unreleased > 0
        ? `Release and sync ${unreleased} unreleased command(s) to mesh peers`
        : 'Build initial release bundle and sync across mesh peers',
      priority: 'high',
      confidence: 0.90,
    });
  }
  if (legacyTargets.length > 0) {
    predictions.push({
      command: 'total-recall composable-cli migrate --dry-run --json',
      reason: `Preview migration of ${legacyTargets.length} legacy command folder(s)`,
      priority: 'medium',
      confidence: 0.85,
    });
  }
  if (withoutTests > 0) {
    const untested = enriched.find(i => !i.has_test);
    predictions.push({
      command: `total-recall composable-cli show ${untested.name}${scopeFlag(untested.scope, untested.group)} --json`,
      reason: `${withoutTests}/${enriched.length} command(s) have no companion .test.mjs file`,
      priority: 'medium',
      confidence: 0.78,
    });
  }
  predictions.push({
    command: 'total-recall composable-cli list --json',
    reason: 'Inspect all registered commands with full metadata, health, and predictions',
    priority: 'low',
    confidence: 0.70,
  });

  return {
    ok: true,
    plugin: 'composable-cli',
    version: pluginVersion(),
    node: nodeId(),
    project,
    health: warnings.length ? 'attention_needed' : 'healthy',
    implemented,
    store: root,
    scope: {
      project: projectDir,
      global: globalDir,
      groups,
    },
    summary: {
      total: enriched.length,
      by_scope: byScope,
      by_risk: byRisk,
      by_health: byHealth,
      with_tests: withTests,
      without_tests: withoutTests,
      with_history: withHistory,
      unreleased,
      shadowed,
      digest_mismatches: digestMismatches,
      missing_descriptions: missingDescriptions,
      legacy_targets: legacyTargets.length,
    },
    release,
    legacy_targets: legacyTargets,
    warnings,
    predictions,
  };
}

export function formatPredictionsText(predictions = [], limit = 3) {
  if (!predictions.length) return '';
  const lines = ['Predicted next actions:'];
  for (const p of predictions.slice(0, limit)) {
    const conf = typeof p.confidence === 'number' ? ` (${Math.round(p.confidence * 100)}%)` : '';
    lines.push(`  - [${p.priority || 'info'}${conf}] ${p.command} — ${p.reason}`);
  }
  return lines.join('\n');
}

export function formatStatusText(status) {
  const s = status.summary;
  const scopeBreakdown = Object.entries(s.by_scope).map(([k, v]) => `${k}=${v}`).join(', ') || 'none';
  const riskBreakdown = Object.entries(s.by_risk).map(([k, v]) => `${k}=${v}`).join(', ') || 'none';
  const lines = [
    `Composable CLI v${status.version} [${status.health}] — node: ${status.node}, project: ${status.project}`,
    `Implemented (${status.implemented.length}): ${status.implemented.join(', ')}`,
    `Store: ${status.store}`,
    `Project commands: ${status.scope.project}`,
  ];
  if (status.scope.global) lines.push(`Global commands: ${status.scope.global}`);
  lines.push(`Inventory: ${s.total} total (${scopeBreakdown}) | risks: ${riskBreakdown} | tests: ${s.with_tests}/${s.total} | history: ${s.with_history}`);
  if (status.release.bundle_exists) {
    lines.push(`Release bundle: ${status.release.bundle_commands} command(s), SHA-256 ${String(status.release.bundle_sha256 || '').slice(0, 12)}, created ${status.release.bundle_created || 'unknown'}`);
  } else {
    lines.push('Release bundle: none built yet');
  }
  if (status.warnings.length) {
    lines.push('Warnings:');
    for (const w of status.warnings) lines.push(`  ! ${w}`);
  }
  const pred = formatPredictionsText(status.predictions);
  if (pred) lines.push(pred);
  return lines.join('\n');
}

export function buildPredictionsForOperation(op, ctx = {}) {
  const flag = scopeFlag(ctx.scope, ctx.group);
  const name = ctx.name;
  switch (op) {
    case 'create':
    case 'update':
    case 'rollback':
      return [
        ...(ctx.has_test ? [{
          command: `total-recall composable-cli test ${name}${flag} --json`,
          reason: `Verify '${name}' with its companion test suite`,
          priority: 'high',
          confidence: 0.95,
        }] : [{
          command: `total-recall composable-cli show ${name}${flag} --json`,
          reason: `Inspect registered metadata and source for '${name}'`,
          priority: 'medium',
          confidence: 0.85,
        }]),
        {
          command: 'total-recall composable-cli mesh-sync --json',
          reason: 'Release and sync updated command bundle across mesh peers and refresh semantic CLI index',
          priority: 'medium',
          confidence: 0.86,
        },
      ];
    case 'remove':
      return [
        {
          command: 'total-recall composable-cli mesh-sync --json',
          reason: 'Propagate removal to release bundle and refresh semantic CLI index',
          priority: 'high',
          confidence: 0.88,
        },
        {
          command: 'total-recall composable-cli list --json',
          reason: 'Confirm remaining commands across active scopes',
          priority: 'low',
          confidence: 0.72,
        },
      ];
    case 'test':
      return ctx.ok ? [
        {
          command: 'total-recall composable-cli mesh-sync --json',
          reason: `Tests passed for '${name}'; release and sync to mesh peers`,
          priority: 'high',
          confidence: 0.88,
        },
        {
          command: `total-recall composable-cli show ${name}${flag} --json`,
          reason: `Inspect full metadata and digest for '${name}'`,
          priority: 'low',
          confidence: 0.70,
        },
      ] : [
        {
          command: `total-recall composable-cli show ${name}${flag} --json`,
          reason: `Inspect source and metadata of failing command '${name}'`,
          priority: 'high',
          confidence: 0.95,
        },
        {
          command: `total-recall composable-cli history ${name}${flag} --json`,
          reason: `Check prior versions of '${name}' for rollback options`,
          priority: 'medium',
          confidence: 0.82,
        },
      ];
    case 'test-path':
      return [
        {
          command: `total-recall composable-cli test ${name}${flag} --json`,
          reason: `Execute the located test file for '${name}'`,
          priority: 'high',
          confidence: 0.94,
        },
      ];
    case 'history':
      return [
        ...(ctx.versions?.length ? [{
          command: `total-recall composable-cli rollback ${name} ${ctx.versions.at(-1)}${flag}`,
          reason: `Restore '${name}' to most recent archived snapshot v${ctx.versions.at(-1)}`,
          priority: 'medium',
          confidence: 0.80,
        }] : []),
        {
          command: `total-recall composable-cli show ${name}${flag} --json`,
          reason: `Inspect active version and digest of '${name}'`,
          priority: 'low',
          confidence: 0.75,
        },
      ];
    case 'release':
      return [
        {
          command: 'total-recall composable-cli mesh-sync --json',
          reason: 'Sync this verified release bundle across online mesh nodes and refresh CLI indexes',
          priority: 'high',
          confidence: 0.94,
        },
        ...(ctx.bundle && ctx.bundle_sha256 ? [{
          command: `total-recall composable-cli sync ${ctx.bundle} --sha256 ${ctx.bundle_sha256} --json`,
          reason: 'Install this pinned bundle locally or on a target node',
          priority: 'medium',
          confidence: 0.82,
        }] : []),
      ];
    case 'sync':
      return [
        {
          command: 'total-recall cli index --refresh --json',
          reason: 'Refresh semantic CLI index to expose newly synced commands',
          priority: 'high',
          confidence: 0.90,
        },
        {
          command: 'total-recall composable-cli status --json',
          reason: 'Verify store health and installed generation',
          priority: 'low',
          confidence: 0.75,
        },
      ];
    case 'mesh-sync': {
      const failed = (ctx.peers || []).filter(p => !p.ok).map(p => p.ip).filter(Boolean);
      if (failed.length) {
        return [{
          command: `total-recall composable-cli mesh-sync --nodes ${failed.join(',')} --json`,
          reason: `Retry sync for ${failed.length} failed peer(s)`,
          priority: 'high',
          confidence: 0.95,
        }];
      }
      return [{
        command: 'total-recall composable-cli status --json',
        reason: 'Verify synced inventory and release bundle health',
        priority: 'low',
        confidence: 0.78,
      }];
    }
    case 'migrate':
      return ctx.dryRun ? [{
        command: 'total-recall composable-cli migrate --json',
        reason: 'Apply previewed command migration into canonical SSSS store',
        priority: 'high',
        confidence: 0.90,
      }] : [{
        command: 'total-recall composable-cli mesh-sync --json',
        reason: 'Release migrated commands and sync across mesh peers',
        priority: 'high',
        confidence: 0.88,
      }];
    case 'rekey':
      return [{
        command: 'total-recall composable-cli status --json',
        reason: 'Verify canonical project bucket and command health after rekey',
        priority: 'medium',
        confidence: 0.85,
      }];
    case 'promote':
      return [{
        command: 'total-recall composable-cli status --json',
        reason: 'Confirm store state after plugin promotion',
        priority: 'medium',
        confidence: 0.82,
      }];
    case 'library':
      return [
        {
          command: 'total-recall composable-cli status --json',
          reason: 'Inspect store health, test coverage, and release status',
          priority: 'low',
          confidence: 0.75,
        },
        {
          command: 'total-recall cli search "<intent>" --json',
          reason: 'Semantically search all built-in, plugin, and composed commands',
          priority: 'low',
          confidence: 0.72,
        },
      ];
    default:
      return [];
  }
}
