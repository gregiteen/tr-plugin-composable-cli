/** Release, verify, and sync the canonical SSSS command bundle across online mesh nodes and refresh live CLI semantic indexes. */
import { spawnSync } from 'node:child_process';
import { releaseCommands } from './release.mjs';

function runTr(args, { timeoutMs = 45000 } = {}) {
  const res = spawnSync('total-recall', args, { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 });
  return { ok: !res.error && res.status === 0, status: res.status ?? 1, stdout: (res.stdout || '').trim(), stderr: (res.stderr || '').trim(), error: res.error?.message || null };
}

function discoverPeers(explicitNodes) {
  if (explicitNodes?.length) return explicitNodes.map(ip => ({ ip, hostname: ip }));
  const probe = runTr(['mesh', 'nodes', '--json'], { timeoutMs: 20000 });
  if (!probe.ok) throw new Error(probe.stderr || probe.error || 'Failed to discover mesh nodes');
  const parsed = JSON.parse(probe.stdout);
  return (parsed.nodes || [])
    .filter(n => n.online && !n.self && n.access_state === 'configured' && n.ip)
    .map(n => ({ ip: n.ip, hostname: n.hostname || n.ip }));
}

export function meshSyncCommands({ nodes, skipIndex = false } = {}) {
  const released = releaseCommands();
  const peers = discoverPeers(nodes);
  const remotePath = '/tmp/tr-composable-bundle.json';
  const results = [];

  for (const peer of peers) {
    const put = runTr(['mesh', 'file', 'put', peer.ip, released.bundle, remotePath], { timeoutMs: 35000 });
    if (!put.ok) {
      results.push({ node: peer.hostname, ip: peer.ip, ok: false, step: 'put', error: put.stderr || put.stdout || put.error });
      continue;
    }
    const remoteCmd = `total-recall composable-cli sync ${remotePath} --sha256 ${released.bundle_sha256} --json && rm -f ${remotePath}` +
      (skipIndex ? '' : ' && (total-recall cli index --refresh --json >/dev/null 2>&1 || true)');
    const synced = runTr(['mesh', 'exec', peer.ip, remoteCmd], { timeoutMs: 45000 });
    let detail = null;
    try { detail = JSON.parse(synced.stdout.split('\n')[0]); } catch { /* ignore */ }
    results.push({
      node: peer.hostname,
      ip: peer.ip,
      ok: synced.ok && detail?.ok !== false,
      installed: detail?.installed ?? null,
      error: synced.ok ? null : (synced.stderr || synced.stdout || synced.error),
    });
  }

  let localIndex = { skipped: skipIndex };
  if (!skipIndex) {
    const idx = runTr(['cli', 'index', '--refresh', '--json'], { timeoutMs: 30000 });
    localIndex = { ok: idx.ok, error: idx.ok ? null : (idx.stderr || idx.error) };
  }

  const ok = results.every(r => r.ok) && (skipIndex || localIndex.ok);
  return { ok, bundle_sha256: released.bundle_sha256, commands: released.commands, peers: results, local_index: localIndex };
}
