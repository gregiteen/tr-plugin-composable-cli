/**
 * v1 Command Wrapper
 *
 * Wraps legacy v1 command files (exporting `run` or `default` with no `meta`)
 * into v2 commands with the standard contract: --help, --json envelope,
 * exit codes 0/1/2/3, and consistent error handling.
 *
 * v1 files are wrapped at load time with `risk: 'write'` and no
 * --json envelope guarantees from the handler itself; the wrapper
 * provides safe defaults for all contract features.
 *
 * `command upgrade <name>` rewrites a v1 file to v2 with proper meta export.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXIT_CODES } from './contract.mjs';

/**
 * Detect whether a command file is v1 (legacy) or v2 (meta export).
 *
 * @param {string} filePath
 * @returns {boolean} true if v1 (no meta export)
 */
export function isV1Command(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const content = fs.readFileSync(filePath, 'utf8');
  // v2 files have an explicit `export const meta` declaration
  return !/export\s+const\s+meta\s*=/.test(content);
}

/**
 * Determine the risk class for a v1 command.
 * Reads optional // @risk tag; defaults to 'write'.
 *
 * @param {string} filePath
 * @returns {string}
 */
export function v1Risk(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const match = content.match(/^\/\/\s*@risk\s+(.+)$/m);
    if (match) {
      const risk = match[1].trim();
      if (['read', 'write', 'money', 'dns-cert', 'production-deploy', 'secret-revoke'].includes(risk)) {
        return risk;
      }
    }
  } catch { /* fall through */ }
  return 'write';
}

/**
 * Determine the description for a v1 command.
 * Reads optional // @description tag.
 *
 * @param {string} filePath
 * @returns {string}
 */
export function v1Description(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const match = content.match(/^\/\/\s*@description\s+(.+)$/m);
    if (match) return match[1].trim();
  } catch { /* fall through */ }
  return '';
}

/**
 * Upgrade a v1 command file to v2.
 * Adds `export const meta = { ... }` and rewrites the function signature.
 *
 * @param {object} options
 * @param {string} options.name - Command name
 * @param {string} options.commandsDir - Directory containing the command
 * @returns {string} Path to the upgraded file
 */
export function upgradeCommand({ name, commandsDir }) {
  const filePath = path.join(commandsDir, `${name}.mjs`);
  if (!fs.existsSync(filePath)) {
    const err = new Error(`Command '${name}' does not exist in ${commandsDir}.`);
    err.exitCode = EXIT_CODES.ERROR;
    throw err;
  }

  const content = fs.readFileSync(filePath, 'utf8');

  // Already v2
  if (!isV1Command(filePath)) {
    const err = new Error(`Command '${name}' is already v2 format.`);
    err.exitCode = EXIT_CODES.USAGE;
    throw err;
  }

  const description = v1Description(filePath);
  const risk = v1Risk(filePath);

  // Read existing version from // @version tag, default 1
  const versionMatch = content.match(/^\/\/\s*@version\s+(\d+)$/m);
  const version = versionMatch ? parseInt(versionMatch[1], 10) : 1;

  // Build v2 file: preserve header comments, add meta, rewrite exports
  const header = content.split('\n').filter((l) => l.startsWith('//')).join('\n');
  const body = content.split('\n').filter((l) => !l.startsWith('//')).join('\n');

  const v2Content = `${header}
// @version ${version}

export const meta = {
  name: ${JSON.stringify(name)},
  description: ${JSON.stringify(description)},
  risk: ${JSON.stringify(risk)},
  version: ${version},
  background: false,
};

// Legacy v1 handler preserved for backward compatibility
${body.trim()}

// v2 entry point (default export)
export default async function main(args, { tr, json, dryRun, log } = {}) {
  // Adapted from the v1 handler
  const old = { run: async (a) => {
    if (typeof run === 'function') return run(a);
    return defaultExport(a);
  }};
  return old.run(args);
}
`;

  fs.writeFileSync(filePath, v2Content, 'utf8');
  return filePath;
}

/**
 * Wrap a v1 command handler into a v2-compatible runner.
 * The wrapper provides --help, --json envelope, and exit codes.
 *
 * @param {object} options
 * @param {string} options.name - Command name
 * @param {Function} options.handler - The v1 handler function (run or default)
 * @param {'run'|'default'} options.handlerType - Which export the handler came from
 * @param {string} [options.description] - Optional description
 * @param {string} [options.risk] - Optional risk class (default 'write')
 * @returns {Function} A v2-compatible async function(args, context)
 */
export function wrapV1Command({ name, handler, handlerType = 'default', description = '', risk = 'write' }) {
  return async function wrappedV1(args, context = {}) {
    const { json = false, dryRun = false, log } = context;

    // Check for --help from args array
    if (args.includes('--help') || args.includes('-h')) {
      const usage = `Usage: total-recall ${name} [args…] [--json]\n\n${description}`;
      if (json) {
        console.log(JSON.stringify({ ok: true, name, description, usage }));
      } else {
        console.log(usage);
      }
      return { ok: true, data: null };
    }

    try {
      let result;
      if (handlerType === 'run') {
        result = await handler([process.execPath, 'total-recall', name, ...args]);
      } else {
        result = await handler(args);
      }

      const exitCode = Number.isInteger(result?.exitCode) ? result.exitCode : EXIT_CODES.OK;

      if (json) {
        console.log(JSON.stringify({
          ok: exitCode === EXIT_CODES.OK,
          exit_code: exitCode,
          result: result?.data ?? result ?? null,
        }));
      }

      return { ok: exitCode === EXIT_CODES.OK, exitCode, data: result?.data ?? result ?? null };
    } catch (error) {
      const exitCode = Number.isInteger(error?.exitCode) ? error.exitCode : EXIT_CODES.ERROR;
      if (json) {
        console.log(JSON.stringify({ ok: false, exit_code: exitCode, error: error.message }));
      } else {
        console.error(`Error: ${error.message}`);
      }
      process.exitCode = exitCode;
      return { ok: false, exitCode, error: error.message };
    }
  };
}