import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { EXIT_CODES } from './contract.mjs';

const require = createRequire(import.meta.url);
const packageRoot = process.env.TR_PACKAGE_ROOT;
if (packageRoot && JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).name !== 'total-recall-brain') {
  throw new Error('Invalid native Total Recall host');
}

function loadHostModule(file) {
  const source = packageRoot ? path.resolve(packageRoot, 'src', file) : require.resolve(`total-recall-brain/src/${file}`);
  return import(pathToFileURL(source).href);
}

export const { CLI_COMMANDS } = await loadHostModule('core/cli-commands.mjs');

export async function printCommandHelp() {
  // Only ask the old handler for help. The plugin owns all command writes.
  const { default: nativeCommand } = await loadHostModule('cli/command.mjs');
  await nativeCommand(['--help']);
}

export async function printPluginOperationHelp(sub, args) {
  const { manifestHelp } = await loadHostModule('core/plugin-help.mjs');
  const manifest = JSON.parse(fs.readFileSync(new URL('../plugin.json', import.meta.url), 'utf8'));
  manifest.cli.answers_help = false;
  process.stdout.write(manifestHelp({ id: manifest.id, manifest }, { subcommand: sub, args }));
}

export async function nativeList(items, validName) {
  const { describeCommandFile } = await loadHostModule('core/command-surface.mjs');
  const commands = new Map();
  for (const { name, scope, path: file } of items) {
    if (!validName.test(name)) continue;
    let source;
    try { source = fs.readFileSync(file, 'utf8'); } catch { continue; }
    if (commands.has(name)) commands.get(name).shadows.push(scope);
    else commands.set(name, { name, scope, ...describeCommandFile(source, name), shadows: [] });
  }
  return [...commands.values()];
}

export const nativeCommands = new Set(['create', 'read', 'update', 'remove', 'list']);
const switches = new Set(['--global', '-g', '--json', '--paths']);
const optionsWithValues = new Set(['--description', '--risk', '--group', '--node', '--from-plugin', '--config-for-skill']);

export function parseNativeCommand(rawArgs) {
  const named = [];
  const positional = [];
  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (switches.has(arg)) named.push(arg === '-g' ? '--global' : arg);
    else if (optionsWithValues.has(arg)) {
      named.push(arg);
      if (i + 1 < rawArgs.length && !switches.has(rawArgs[i + 1]) && !optionsWithValues.has(rawArgs[i + 1])) named.push(rawArgs[++i]);
    } else positional.push(arg);
  }
  const [sub, name, code] = positional;
  return { sub, name, code, args: [...positional.slice(1), ...named], named };
}

export function usageError(message) {
  return Object.assign(new Error(message), { exitCode: EXIT_CODES.USAGE });
}
