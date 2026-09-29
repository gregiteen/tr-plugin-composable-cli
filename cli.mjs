#!/usr/bin/env node
/**
 * Composable CLI CLI Handler
 * Executed via: npx total-recall composable-cli <subcommand>
 */
import path from 'node:path';
import {
  commandCreate,
  commandRead,
  commandUpdate,
  commandRemove,
  commandList,
  safeCommandName,
} from './src/command.mjs';

function resolveCommandsDir() {
  return path.join(process.cwd(), '.agent', 'commands');
}

const IMPLEMENTED = {
  create: async (args) => {
    const name = args[0];
    const code = args[1];
    const commandsDir = resolveCommandsDir();
    const commandPath = commandCreate({ name, code, commandsDir });
    console.log(`✔ Created command: ${name} -> ${commandPath}`);
  },
  read: async (args) => {
    const name = args[0];
    const commandsDir = resolveCommandsDir();
    console.log(commandRead(name, commandsDir));
  },
  update: async (args) => {
    const name = args[0];
    const code = args[1];
    const commandsDir = resolveCommandsDir();
    commandUpdate({ name, code, commandsDir });
    console.log(`✔ Updated command: ${name}`);
  },
  remove: async (args) => {
    const name = args[0];
    const commandsDir = resolveCommandsDir();
    commandRemove(name, commandsDir);
    console.log(`✔ Removed command: ${name}`);
  },
  list: async (args) => {
    const json = args.includes('--json');
    const commandsDir = resolveCommandsDir();
    const items = commandList([{ scope: 'project', dir: commandsDir }]);
    if (json) {
      console.log(JSON.stringify(items));
    } else {
      if (!items.length) {
        console.log('No custom commands found.');
      } else {
        console.log(`Project CLI commands (${commandsDir}):`);
        for (const item of items) {
          console.log(`  - ${item.name} (${item.path})`);
        }
      }
    }
  },
};

export async function run(argv = []) {
  const args = Array.isArray(argv) ? argv.slice(3) : [];
  const sub = args[0] || 'status';
  const json = args.includes('--json');

  if (sub === 'status') {
    const status = {
      plugin: 'composable-cli',
      implemented: ['status', ...Object.keys(IMPLEMENTED)],
    };
    if (json) console.log(JSON.stringify(status));
    else {
      console.log(`Composable CLI: implemented subcommands: ${status.implemented.join(', ')}`);
    }
    return;
  }

  if (IMPLEMENTED[sub]) {
    try {
      await IMPLEMENTED[sub](args.slice(1));
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exitCode = err.exitCode || 1;
    }
    return;
  }

  console.error(`Composable CLI: "${sub}" is not implemented.`);
  process.exitCode = 2;
}

export default run;
