// Run by http.test.mjs in a child process with a watchdog. A stalled retry loop would not let a
// timer of its own process fire (12-lessons.md, lesson 46), so every scenario of getText is a
// process of its own: it prints what it got as one JSON line and must end at once; a process still
// alive after WATCHDOG milliseconds is stopped with the status 3.
// Usage: node http-probe.mjs <url> <options as JSON>
// The options are those of getText, with `backoffMs` as a number of milliseconds (a function cannot
// travel as JSON) and `log` set here.
import { getText } from "./http.mjs";

const WATCHDOG = 15_000;
setTimeout(() => {
  console.error("WATCHDOG: the process is still alive after a request settled");
  process.exit(3);
}, WATCHDOG).unref();

const [url, given = "{}"] = process.argv.slice(2);
const { backoffMs = 10_000, ...options } = JSON.parse(given);
const started = Date.now();
const elapsed = () => Date.now() - started;
try {
  const text = await getText(url, { ...options, backoffMs: () => backoffMs, log: (line) => console.log(`log ${line}`) });
  console.log(JSON.stringify({ ok: text, elapsed: elapsed() }));
} catch (error) {
  console.log(JSON.stringify({ error: error.message, status: error.status ?? null, unreachable: Boolean(error.unreachable), rateLimited: Boolean(error.rateLimited), elapsed: elapsed() }));
}
