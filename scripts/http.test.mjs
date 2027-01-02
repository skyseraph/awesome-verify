import test from "node:test";
import assert from "node:assert/strict";
import { rateLimitWait } from "./lib/http.mjs";
import { closedPort, localServer, run, SCAFFOLD } from "./lib/testing.mjs";

// Every scenario of getText runs scripts/lib/http-probe.mjs in a child process with a watchdog
// (12-lessons.md, lesson 46): a retry loop that stalls would not let a timer of its own process
// fire, so a hang shows as the probe's status 3, never as a test that does not end. The backoff is
// short in these runs; the waits for a rate limit are not, since they are what is measured.
async function probe(url, options) {
  const { code, stdout, stderr } = await run(process.execPath, ["scripts/lib/http-probe.mjs", url, JSON.stringify(options)], { cwd: SCAFFOLD });
  assert.notEqual(code, 3, `the probe was stopped by its watchdog: ${stderr}`);
  assert.equal(code, 0, stderr);
  const lines = stdout.trim().split("\n");
  return { ...JSON.parse(lines.at(-1)), logs: lines.filter((line) => line.startsWith("log ")).map((line) => line.slice(4).trim()) };
}

// A server that answers as the services do when they fail: by path, and by how often it was asked.
const answer = (req, res, path, count) => {
  if (path === "/500-twice") { if (count <= 2) { res.writeHead(500); return res.end("boom"); } res.writeHead(200); return res.end("ok"); }
  if (path === "/429-twice") { if (count <= 2) { res.writeHead(429); return res.end("slow down"); } res.writeHead(200); return res.end("ok"); }
  if (path === "/403") { res.writeHead(403); return res.end("forbidden"); }
  if (path === "/hang") return undefined; // never answered; the server ends it when it closes
  if (path === "/first-wins") { if (count === 1) return setTimeout(() => { res.writeHead(200); res.end("first"); }, 400); return undefined; }
  if (path === "/retry-after-1") { if (count === 1) { res.writeHead(403, { "retry-after": "1", "x-ratelimit-remaining": "0" }); return res.end("limit"); } res.writeHead(200); return res.end("ok"); }
  if (path === "/retry-after-3") { res.writeHead(429, { "retry-after": "3" }); return res.end("limit"); }
  if (path === "/reset-in-1h") { res.writeHead(429, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 3_600) }); return res.end("daily budget"); }
  if (path === "/remaining-0-only") { res.writeHead(403, { "x-ratelimit-remaining": "0" }); return res.end("limit"); }
  res.writeHead(200);
  return res.end("hi");
};
// A backoff of 10 ms: the probe takes it as a number (see http-probe.mjs).
const quick = { retries: 2, backoffMs: 10 };
const hitsOn = (server, path, before) => (server.hits[path] ?? 0) - before;

test("the wait for a spent rate limit is read from the headers of a 403 or a 429, and from nothing else", () => {
  const at = Date.parse("2026-12-28T10:00:00Z");
  const answer = (status, headers) => ({ status, headers: new Headers(headers) });
  // Nothing before the reset: the Unix time x-ratelimit-reset names, and a second of margin.
  assert.equal(rateLimitWait(answer(429, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(at / 1000 + 120) }), at), 121_000);
  // Something still left: a plain rate limit, which a backoff clears.
  assert.equal(rateLimitWait(answer(429, { "x-ratelimit-remaining": "12", "x-ratelimit-reset": String(at / 1000 + 120) }), at), null);
  // retry-after counts seconds, or names a date; the longer of the two waits is the one taken.
  assert.equal(rateLimitWait(answer(403, { "retry-after": "60" }), at), 61_000);
  assert.equal(rateLimitWait(answer(429, { "retry-after": "60", "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(at / 1000 + 30) }), at), 61_000);
  assert.equal(rateLimitWait(answer(429, { "retry-after": new Date(at + 30_000).toUTCString() }), at), 31_000);
  // A limit spent with no word of when it resets: unknown, which is never waited for.
  assert.equal(rateLimitWait(answer(403, { "x-ratelimit-remaining": "0" }), at), Infinity);
  // Any other status, a 403 or a 429 without headers, a reset already past, or a plain object instead of Headers.
  assert.equal(rateLimitWait(answer(500, { "retry-after": "60" }), at), null);
  assert.equal(rateLimitWait(answer(403, {}), at), null);
  assert.equal(rateLimitWait(answer(429, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(at / 1000 - 5) }), at), null);
  assert.equal(rateLimitWait({ status: 429, headers: { "x-ratelimit-remaining": "0", "retry-after": "2" } }, at), 3_000);
  assert.equal(rateLimitWait({ status: 429 }, at), null);
});

test("a 5xx and a plain 429 are retried with backoff until the server answers", async () => {
  const server = await localServer(answer);
  try {
    for (const path of ["/500-twice", "/429-twice"]) {
      const result = await probe(`${server.url}${path}`, quick);
      assert.equal(result.ok, "ok", path);
      // Two requests failed on both ways (fetch, then curl), the third answered.
      assert.equal(server.hits[path], 3, path);
      assert.ok(result.logs.some((line) => /^retry 1\/2 after (500|429) /.test(line)), `${path}: ${result.logs}`);
    }
  } finally {
    await server.close();
  }
});

test("a 403 is final at once, and is retried only when it is listed as retryable", async () => {
  const server = await localServer(answer);
  try {
    const before = server.hits["/403"] ?? 0;
    const final = await probe(`${server.url}/403`, quick);
    assert.equal(final.status, 403);
    assert.equal(hitsOn(server, "/403", before), 1, "no second way of asking for a client error");
    const listed = await probe(`${server.url}/403`, { retries: 1, backoffMs: 10, retryOn: [403] });
    assert.equal(listed.status, 403);
    assert.equal(hitsOn(server, "/403", before + 1), 4, "three attempts, fetch and curl for each");
  } finally {
    await server.close();
  }
});

test("a request that times out is retried, and the process does not stay alive for what it started", async () => {
  const server = await localServer(answer);
  try {
    const result = await probe(`${server.url}/hang`, { timeout: 600, retries: 1, backoffMs: 10 });
    assert.match(result.error, /abort|timed? ?out|timeout/i);
    assert.ok(server.hits["/hang"] >= 2, `${server.hits["/hang"]} requests`);
    assert.ok(result.elapsed < 10_000, `${result.elapsed}ms`);
  } finally {
    await server.close();
  }
});

test("the request that loses a race is stopped on the way out, so the process ends at once", async () => {
  const server = await localServer(answer);
  try {
    // The first request (fetch) is answered after 400 ms; curl, sent after the hedge, hangs. Left
    // to its own timeout of 30 s, it would keep the process alive until the watchdog fired.
    const result = await probe(`${server.url}/first-wins`, { hedge: 100, timeout: 30_000 });
    assert.equal(result.ok, "first");
    assert.equal(server.hits["/first-wins"], 2);
    assert.ok(result.elapsed < 10_000, `${result.elapsed}ms`);
  } finally {
    await server.close();
  }
});

test("a host that refuses the connection is given up on at once, not after minutes of backoff", async () => {
  // The port was just released; nothing listens on it. (Not 1, 7, or 9: fetch will not connect to those at all.)
  const url = `http://127.0.0.1:${await closedPort()}/x`;
  // With curl, the two ways of asking refuse within one attempt; without it, the second refusal comes after one retry.
  for (const [options, retries] of [[{ retries: 6, backoffMs: 10 }, 0], [{ retries: 6, backoffMs: 10, fallbackToCurl: false }, 1]]) {
    const result = await probe(url, options);
    assert.equal(result.unreachable, true, result.error);
    assert.match(result.error, /did not accept the connection/);
    assert.ok(result.elapsed < 5_000, `${result.elapsed}ms`);
    assert.equal(result.logs.length, retries, `${JSON.stringify(options)}: ${result.logs}`);
  }
});

test("a spent rate limit is waited for when it resets soon, and named with its minutes when it does not", async () => {
  const server = await localServer(answer);
  try {
    const soon = await probe(`${server.url}/retry-after-1`, { retries: 0 });
    assert.equal(soon.ok, "ok");
    assert.equal(server.hits["/retry-after-1"], 2);
    assert.ok(soon.elapsed >= 1_000, `${soon.elapsed}ms`);
    // The wait is a second plus a second of margin.
    assert.match(soon.logs[0], /waiting 2s for it to reset/);

    const far = await probe(`${server.url}/reset-in-1h`, { retries: 0 });
    assert.equal(far.rateLimited, true);
    // An hour from now, to the minute, and the ten minutes this script waits at most.
    assert.match(far.error, /resets in 6[01] minutes, longer than the 10 minutes this script waits/);
    assert.match(far.error, /token with a higher limit/);
    assert.equal(server.hits["/reset-in-1h"], 1, "the limit is not asked again");

    const unknown = await probe(`${server.url}/remaining-0-only`, { retries: 0 });
    assert.equal(unknown.rateLimited, true);
    assert.match(unknown.error, /does not say when it resets/);
    assert.equal(server.hits["/remaining-0-only"], 1);

    const over = await probe(`${server.url}/retry-after-3`, { retries: 0, maxWait: 1_000 });
    assert.equal(over.rateLimited, true);
    assert.match(over.error, /longer than the 1 minute this script waits/);
    assert.equal(server.hits["/retry-after-3"], 1);
  } finally {
    await server.close();
  }
});
