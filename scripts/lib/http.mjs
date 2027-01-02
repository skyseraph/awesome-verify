// The HTTP layer of every script of the skill: GET a URL as text, retrying transient failures, with
// curl alongside Node's fetch, which stalls indefinitely on some networks. Nothing here knows a
// topic or a project. The scripts of a collection and the discovery scripts of the skill both import
// this file; there is no second copy.
import { execFile } from "node:child_process";
import { STATUS_CODES } from "node:http";
import { promisify } from "node:util";

const run = promisify(execFile);

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// curl is sent too when fetch has not answered after this long.
const HEDGE = 4_000;
// The wait before a retry: ten seconds, then twenty, up to sixty.
const backoff = (attempt) => 10_000 * Math.min(attempt, 6);
// The longest a request waits for a spent rate limit to reset before it gives up with a message.
const RATE_LIMIT_WAIT = 10 * 60_000;
// The statuses that come with a spent rate limit, and the headers that say when it resets.
const LIMITED = new Set([403, 429]);

// An address as it may be printed in a message: the value of a credential in its query is left out,
// so that a failed request does not put an API key into a terminal or a log.
const shown = (url) => String(url).replace(/([?&](?:api_?key|key|token|access_token)=)[^&\s]*/gi, "$1***");
const seconds = (ms) => String(Math.round(ms / 100) / 10);

async function viaFetch(url, headers, timeout, signal) {
  const response = await fetch(url, { headers, signal: AbortSignal.any([AbortSignal.timeout(timeout), signal]) });
  if (response.ok) return await response.text();
  // The answer's headers go with the error: a service that tells in them which limit was spent
  // (GitHub in retry-after, OpenAlex in x-ratelimit-remaining) can then be told apart from a
  // refusal that is final. curl, the other way below, reports a status and nothing else.
  throw Object.assign(new Error(`${response.status} ${response.statusText} for ${shown(url)}`), { status: response.status, headers: response.headers });
}

// An answer that --fail refuses ("curl: (22) The requested URL returned error: 404") is reported as
// fetch reports one, by its status, so that a caller judges the two the same way; a failure of
// curl's own (a timeout, a refused connection) is thrown with curl's reason and exit code, not with
// the command line, which carries the address.
async function viaCurl(url, headers, timeout, connect, signal) {
  const args = ["-g", "-sS", "--fail", "-L", "--connect-timeout", seconds(connect), "-m", seconds(timeout), url];
  for (const [name, value] of Object.entries(headers)) args.push("-H", `${name}: ${value}`);
  try {
    return (await run("curl", args, { maxBuffer: 64 * 1024 * 1024, signal })).stdout;
  } catch (error) {
    const status = Number(/returned error: (\d{3})/.exec(String(error.stderr ?? ""))?.[1]);
    if (status) throw Object.assign(new Error(`${status} ${STATUS_CODES[status] ?? ""} for ${shown(url)}`), { status });
    throw Object.assign(new Error(`curl failed for ${shown(url)}: ${String(error.stderr ?? error.message).trim()}`), { curl: error.code, stderr: String(error.stderr ?? "") });
  }
}

// A request is watched apart: what its promise settles to names the promise itself, so that a
// request that has answered is taken out of those still waited for.
const settled = (request) => {
  const promise = request.then((text) => ({ request: promise, text }), (error) => ({ request: promise, error }));
  return promise;
};

// A client error is final, except the statuses in `retryOn` (GitHub answers a spent search quota
// with 403); 408 and 429 are transient.
const permanent = (error, retryOn) => Boolean(error.status) && error.status < 500 && error.status !== 429 && error.status !== 408 && !retryOn.includes(error.status);

// A connection the host did not accept, as when a service refuses an address for a while: from
// fetch by the code of its cause, from curl by its exit code (6: no such host, 7: no connection,
// 28 with a connect that timed out).
const REFUSED = new Set(["UND_ERR_CONNECT_TIMEOUT", "ECONNREFUSED", "ENOTFOUND", "EHOSTUNREACH"]);
const unreachable = (error) => REFUSED.has(error?.cause?.code)
  || [6, 7].includes(error?.curl)
  || (error?.curl === 28 && /Failed to connect|Connection timed out/i.test(error?.stderr ?? ""));

// A header of an answer that failed, whichever way it came: a Headers from fetch, a plain object
// from a test.
export const headerOf = (error, name) => (error.headers?.get ? error.headers.get(name) : error.headers?.[name]) ?? null;

// How long to wait before asking again when a service says its limit is spent, or null when the
// answer says no such thing. x-ratelimit-reset is a Unix time (GitHub's and OpenAlex's), retry-after
// counts seconds from now or names a date; the reset counts only when nothing is left.
export function rateLimitWait(error, now = Date.now()) {
  if (!LIMITED.has(error.status)) return null;
  const remaining = headerOf(error, "x-ratelimit-remaining");
  const reset = Number(headerOf(error, "x-ratelimit-reset"));
  const retryAfter = headerOf(error, "retry-after");
  const retryAfterMs = retryAfter === null ? null : /^\d+$/.test(retryAfter.trim()) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - now;
  const waits = [];
  // Nothing left: the reset counts when it is known, else retry-after, else the wait is unknown.
  if (remaining === "0") waits.push(Number.isFinite(reset) && reset > 0 ? reset * 1000 - now : retryAfterMs ?? Infinity);
  if (retryAfterMs !== null) waits.push(retryAfterMs);
  const wait = waits.length ? Math.max(...waits) : NaN;
  return Number.isFinite(wait) && wait > 0 ? wait + 1_000 : wait === Infinity ? Infinity : null;
}

// An answer that names a spent limit in its headers: final for the request that got it, as a client
// error is, since a second way of asking would only spend another request.
const limitedAnswer = (error) => LIMITED.has(error.status) && (headerOf(error, "retry-after") !== null || headerOf(error, "x-ratelimit-remaining") !== null);

// Neither way could connect twice: a backoff would only add minutes to a refusal, so this ends here.
const refused = (url, last) => Object.assign(new Error(`${new URL(url).host} did not accept the connection (${last.message}); it may be refusing this address for a while, as arXiv does after too many requests`), { unreachable: true });

// A spent rate limit that will not reset within the time this script waits. The minutes are named,
// and why a large collection wants a token with a higher limit, which is the way out.
const rateLimited = (url, error, wait, maxWait) => {
  const host = new URL(url).host;
  const minutes = Math.ceil(wait / 60_000);
  const budget = Math.ceil(maxWait / 60_000);
  const when = Number.isFinite(wait)
    ? `resets in ${minutes} minute${minutes === 1 ? "" : "s"}, longer than the ${budget} minute${budget === 1 ? "" : "s"} this script waits`
    : "does not say when it resets (no x-ratelimit-reset, no retry-after)";
  return Object.assign(new Error(`${host} has spent its rate limit for this token and ${when}. A collection with many entries needs a token with a higher limit (GITHUB_TOKEN for GitHub, OPENALEX_API_KEY for OpenAlex); without one, a run over the limit stops here.`), { status: error.status, rateLimited: true });
};

// Runs fetch and, after `hedge`, curl as well; the first body wins. When fetch gives up at once
// with a transient error, curl starts then, instead of the whole attempt waiting for its backoff.
// The requests not answered yet are waited for together, and one that joins them while the wait is
// on (curl after the hedge) is waited for as well. Whichever loses is stopped on the way out: a
// curl that hangs or a fetch that stalls would otherwise keep the process alive until its own
// timeout.
async function hedged(url, headers, timeout, connect, hedge, retryOn, giveUp) {
  const controller = new AbortController();
  let last;
  let refusals = 0;
  let curl = null;
  let wake = null;
  let pending = [settled(viaFetch(url, headers, timeout, controller.signal))];
  const startCurl = () => {
    if (curl) return;
    pending.push((curl = settled(viaCurl(url, headers, timeout, connect, controller.signal))));
    wake?.();
  };
  const timer = setTimeout(startCurl, hedge);
  try {
    while (pending.length) {
      let end;
      const joined = new Promise((resolve) => (end = resolve));
      wake = end;
      const first = await Promise.race([...pending, joined]);
      wake = null;
      // A request joined the list: wait again, with it.
      if (first === undefined) continue;
      pending = pending.filter((request) => request !== first.request);
      if ("text" in first) return first.text;
      // Of two failures, the one that carries the answer's headers is kept: it alone says which limit was spent.
      if (!last || first.error.headers || !last.headers) last = first.error;
      // Thrown here before curl starts, when fetch answers first: an error that ends the request
      // does not need a second way of asking.
      if (permanent(last, retryOn) || giveUp?.(last) || limitedAnswer(last)) throw last;
      if (unreachable(last)) refusals += 1;
      if (!pending.length) startCurl();
    }
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
  if (refusals >= 2) throw refused(url, last);
  throw last;
}

// GET a URL and return the body as text. Transient failures are retried with backoff; a client
// error is final, except the statuses in `retryOn` (GitHub answers a spent search quota with 403).
// A 403 or 429 that carries rate-limit headers is waited for until the limit resets, for at most
// `maxWait` in all; past that the error says how many minutes are left and why a large collection
// wants a token with a higher limit. A host that refuses the connection twice is final too, and so
// is an error that `giveUp` names from its status and headers (curl's errors carry the status only):
// OpenAlex answers a spent daily budget with a 429 like any other rate limit, which no wait of this
// script clears. `log` hears of every retry and every wait.
export async function getText(url, { headers = {}, timeout = 60_000, connect = 15_000, retries = 6, retryOn = [], fallbackToCurl = true, giveUp = null, log = console.error, hedge = HEDGE, backoffMs = backoff, maxWait = RATE_LIMIT_WAIT } = {}) {
  let last;
  let refusals = 0;
  let waited = 0;
  for (let attempt = 0; attempt <= retries;) {
    try {
      return fallbackToCurl ? await hedged(url, headers, timeout, connect, hedge, retryOn, giveUp) : await viaFetch(url, headers, timeout, new AbortController().signal);
    } catch (error) {
      if (giveUp?.(error)) throw error;
      const wait = rateLimitWait(error);
      if (wait !== null) {
        if (wait + waited > maxWait) throw rateLimited(url, error, wait, maxWait);
        log(`  ${new URL(url).host} has spent its rate limit: waiting ${Math.ceil(wait / 1_000)}s for it to reset`);
        await sleep(wait);
        waited += wait;
        continue;
      }
      if (permanent(error, retryOn) || error.unreachable) throw error;
      // Without curl, one attempt is one try: two refusals in a row end the request the same way.
      if (unreachable(error) && ++refusals >= 2) throw refused(url, error);
      last = error;
    }
    if (attempt >= retries) break;
    attempt += 1;
    log(`  retry ${attempt}/${retries} after ${last?.message ?? "no answer"}`);
    await sleep(backoffMs(attempt));
  }
  throw last ?? new Error(`no answer from ${url}`);
}

export const getJson = async (url, options) => JSON.parse(await getText(url, options));

// Decodes the handful of XML/HTML entities these feeds use.
export const decodeEntities = (text = "") => text
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&quot;", '"')
  .replaceAll("&apos;", "'")
  .replaceAll("&#39;", "'")
  .replaceAll("&amp;", "&");

// The first match of a regex with one capture group, or "".
export const field = (text, pattern) => (text.match(pattern)?.[1] ?? "").trim();

export const squash = (text) => text.replace(/\s+/g, " ").trim();
