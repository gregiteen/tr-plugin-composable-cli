/** One CLI discovery view: installed plugin operations plus owned composed commands. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { commandList } from './command.mjs';
import { buildPredictionsForOperation, inspectCommand } from './enrich.mjs';
import { getCommandTargets } from './resolve.mjs';

export async function buildCliLibrary({ projectRoot = process.cwd(), packageRoot = process.env.TR_PACKAGE_ROOT, loadCatalog } = {}) {
  if (!loadCatalog) {
    if (!packageRoot || !path.isAbsolute(packageRoot)) throw new Error('Verified Total Recall host package context required for CLI library');
    const root = fs.realpathSync(packageRoot);
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    if (pkg.name !== 'total-recall-brain') throw new Error('Selected host is not a Total Recall package');
    const module = await import(pathToFileURL(path.join(root, 'src/core/plugin-catalog.mjs')).href);
    loadCatalog = module.buildPluginCatalog;
  }
  const catalog = await loadCatalog(projectRoot);
  const rawItems = commandList(getCommandTargets({ cwd: projectRoot }));
  const composedCommands = rawItems.map(item => inspectCommand(item, rawItems));
  const byScope = {};
  const byRisk = {};
  let withTests = 0;
  for (const c of composedCommands) {
    byScope[c.scope] = (byScope[c.scope] || 0) + 1;
    const rk = c.risk || 'undeclared';
    byRisk[rk] = (byRisk[rk] || 0) + 1;
    if (c.has_test) withTests += 1;
  }
  return {
    ...catalog,
    composedCommands,
    summary: {
      plugins: Array.isArray(catalog.plugins) ? catalog.plugins.length : 0,
      plugin_commands: Array.isArray(catalog.commands) ? catalog.commands.length : 0,
      composed_commands: composedCommands.length,
      by_scope: byScope,
      by_risk: byRisk,
      with_tests: withTests,
    },
    predictions: buildPredictionsForOperation('library'),
    evidence: 'Declared local capabilities; provider readiness requires execution verification',
  };
}
