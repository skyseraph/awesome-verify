// The command line and JSON files, as the scripts of a collection and the discovery scripts of the
// skill share them. Nothing here knows a topic or a project.
import { readFile, writeFile } from "node:fs/promises";

export const today = () => new Date().toISOString().slice(0, 10);

// JSON as the collection keeps it: one space of indent and a newline at the end, so that a diff
// shows only the lines that changed.
export const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
export const writeJson = async (path, value, indent = 1) => writeFile(path, `${JSON.stringify(value, null, indent)}\n`);

// The command line: `--name value` or `--name=value` for the options in `value` (each comes back
// as a list: repeat an option to give more than one value), `--flag` for those in `flag`, and `_`
// for what is left.
export function parseArgs(argv, { value = [], flag = [] } = {}) {
  const options = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--") {
      options._.push(...argv.slice(index + 1));
      break;
    }
    if (!arg.startsWith("--")) {
      options._.push(arg);
      continue;
    }
    const equals = arg.indexOf("=");
    const name = equals === -1 ? arg : arg.slice(0, equals);
    if (flag.includes(name)) {
      if (equals !== -1) throw new Error(`${name} takes no value`);
      options[name.slice(2)] = true;
    } else if (value.includes(name)) {
      const given = equals === -1 ? argv[++index] : arg.slice(equals + 1);
      if (given === undefined || (equals === -1 && given.startsWith("--"))) throw new Error(`${name} needs a value`);
      (options[name.slice(2)] ??= []).push(given);
    } else throw new Error(`Unknown option ${name}`);
  }
  return options;
}

// The lines of a file of queries, ids, or repositories: blank lines and those starting with # are skipped.
export async function readLines(path) {
  return (await readFile(path, "utf8")).split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
}

// Ends a command with a message on stderr and the status 1, as a command-line tool does. The
// functions it calls throw instead, so that a test or another script can catch what went wrong.
export const fail = (message) => {
  console.error(`Error: ${message}`);
  process.exit(1);
};
