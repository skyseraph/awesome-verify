import test, { mock } from "node:test";
import assert from "node:assert/strict";

// The URLs are compared whole, so no key or mailto from the environment may be added to them.
delete process.env.OPENALEX_API_KEY;
delete process.env.OPENALEX_MAILTO;
import { arxivIdOf, arxivIdsOf, ASK_OPENALEX, budgetSpent, citationsOf, fetchCitations, foundByTitle, OPENALEX, requestedIdOf, workIdsOf } from "./lib/openalex.mjs";
import { withoutWaiting } from "./lib/testing.mjs";

const W = (id) => `https://openalex.org/${id}`;
const arxiv = (id) => `https://arxiv.org/abs/${id}`;

// One paper posted to arXiv twice. OpenAlex merged the two preprints into one work whose DOI is the
// journal's; its first arXiv location is the preprint of 2024, which the collection does not have.
// The collection has the second, 2501.00001.
const TWO_PREPRINTS = {
  id: W("W2"),
  doi: "https://doi.org/10.1234/example.2024",
  cited_by_count: 12,
  referenced_works: [W("W1")],
  locations: [{ landing_page_url: arxiv("2401.00999") }, { landing_page_url: arxiv("2501.00001") }],
};
const CITES_BACK = {
  id: W("W1"),
  doi: "https://doi.org/10.48550/arxiv.2402.00002",
  cited_by_count: 30,
  // A reference to itself and one to a work outside the collection make no edge.
  referenced_works: [W("W2"), W("W1"), W("W9")],
  locations: [{ landing_page_url: arxiv("2402.00002") }],
};

test("a work with several arXiv numbers is attributed to the one that was asked for", () => {
  assert.deepEqual(arxivIdsOf(TWO_PREPRINTS), ["2401.00999", "2501.00001"]);
  // The first id a work lists is not the one the collection has.
  assert.equal(arxivIdOf(TWO_PREPRINTS), "2401.00999");
  assert.equal(arxivIdOf(CITES_BACK), "2402.00002");
  assert.equal(requestedIdOf(TWO_PREPRINTS, new Set(["2501.00001"])), "2501.00001");
  assert.equal(requestedIdOf(TWO_PREPRINTS, new Set(["2401.00999"])), "2401.00999");
  // Nothing that was asked for: the work is not recorded under any of its ids.
  assert.equal(requestedIdOf(TWO_PREPRINTS, new Set(["2405.55555"])), null);
  assert.equal(requestedIdOf(CITES_BACK, new Set(["2501.00001"])), null);
  // An arXiv DOI counts as an id too, and leads; a repeated id is listed once.
  assert.deepEqual(arxivIdsOf({ doi: "https://doi.org/10.48550/arxiv.2501.00001", locations: [{ landing_page_url: arxiv("2401.00999") }, { landing_page_url: arxiv("2501.00001v2") }] }), ["2501.00001", "2401.00999"]);
  assert.deepEqual(arxivIdsOf({ id: W("W3") }), []);
  assert.equal(arxivIdOf({ id: W("W3") }), null);
});

test("counts and edges come from the works as attributed, and only among them", () => {
  const works = new Map([["2501.00001", TWO_PREPRINTS], ["2402.00002", CITES_BACK]]);
  const { counts, edges } = citationsOf(works);
  assert.deepEqual(counts, { "2501.00001": 12, "2402.00002": 30 });
  // The edge starts at the arXiv id the collection knows, not at the work's first preprint.
  assert.deepEqual(edges, [
    { source: "2501.00001", target: "2402.00002", verifiedBy: "openalex" },
    { source: "2402.00002", target: "2501.00001", verifiedBy: "openalex" },
  ]);
  // A work without a count is a paper with zero citations.
  assert.deepEqual(citationsOf(new Map([["2403.00003", { id: W("W3"), referenced_works: [W("W9")] }]])), { counts: { "2403.00003": 0 }, edges: [] });
});

test("papers the DOI filter does not return are asked for one by one, and a 404 means not indexed yet", async () => {
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    if (String(url).startsWith("https://api.openalex.org/works?")) return new Response(JSON.stringify({ results: [TWO_PREPRINTS, CITES_BACK] }), { status: 200 });
    // The single-work address has the third paper, which the filter did not return.
    if (String(url).includes(encodeURIComponent("https://doi.org/10.48550/arxiv.2403.00003"))) {
      return new Response(JSON.stringify({ id: W("W3"), cited_by_count: 3, referenced_works: [W("W2")] }), { status: 200 });
    }
    return new Response("not found", { status: 404 });
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const lines = [];
    const { counts, edges, found } = await withoutWaiting(fetchCitations(["2501.00001", "2402.00002", "2403.00003", "2404.00004"], { log: (line) => lines.push(line) }));
    assert.equal(found, 3);
    assert.deepEqual(counts, { "2501.00001": 12, "2402.00002": 30, "2403.00003": 3 });
    assert.deepEqual(edges.map(({ source, target }) => `${source}>${target}`).sort(), ["2402.00002>2501.00001", "2403.00003>2501.00001", "2501.00001>2402.00002"]);
    // One request for the fifty at a time, then one each for the two it did not return.
    assert.equal(asked.length, 3);
    const single = (id) => `https://api.openalex.org/works/${encodeURIComponent(`https://doi.org/10.48550/arxiv.${id}`)}?`;
    assert.match(asked[0], /^https:\/\/api\.openalex\.org\/works\?filter=doi%3A10\.48550%2Farxiv\.2501\.00001%7C10\.48550%2Farxiv\.2402\.00002%7C10\.48550%2Farxiv\.2403\.00003%7C10\.48550%2Farxiv\.2404\.00004&per-page=50&(&?api_key=[^&]*&)?select=/);
    assert.ok(asked[1].startsWith(single("2403.00003")), asked[1]);
    assert.ok(asked[2].startsWith(single("2404.00004")), asked[2]);
    for (const url of asked) assert.ok(url.includes("select=id,doi,cited_by_count,referenced_works,locations"), url);
    assert.deepEqual(lines, ["OpenAlex 4/4", "OpenAlex, one by one: 2/2"]);
  } finally {
    mock.timers.reset();
    mock.restoreAll();
  }
});

// A paper OpenAlex filed under an SSRN DOI, with the arXiv preprint as one of its locations: neither
// the DOI filter nor the single-work address of its arXiv DOI returns it; a title search does.
const UNDER_SSRN = {
  id: W("W4"),
  doi: "https://doi.org/10.2139/ssrn.7706922",
  cited_by_count: 4,
  referenced_works: [W("W2")],
  locations: [{ landing_page_url: "https://doi.org/10.2139/ssrn.7706922" }, { landing_page_url: arxiv("2611.23346") }],
};
// A work of a similar title, which lists another arXiv id: another paper, however close the title.
const NEAR_TITLE = {
  id: W("W5"),
  doi: "https://doi.org/10.48550/arxiv.2606.16420",
  cited_by_count: 39,
  referenced_works: [],
  locations: [{ landing_page_url: arxiv("2606.16420") }],
};

test("among the results of a title search, only a work that lists the arXiv id asked for counts", () => {
  assert.equal(foundByTitle([NEAR_TITLE, UNDER_SSRN], "2611.23346"), UNDER_SSRN);
  assert.equal(foundByTitle([NEAR_TITLE, UNDER_SSRN], "2404.00004"), null);
  assert.equal(foundByTitle([NEAR_TITLE], "2606.16420"), NEAR_TITLE);
  assert.equal(foundByTitle([], "2611.23346"), null);
  assert.equal(foundByTitle(undefined, "2611.23346"), null);
});

test("a paper under another DOI is found by its title; a paper whose title only brings near misses stays unfound", async () => {
  const titles = { "2611.23346": "Securing and Auditing Long-Horizon LLM Agents: State-Transfer Auditing", "2404.00004": "Self-Evolving Playbooks for Agentic Security Auditing" };
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    if (String(url).startsWith("https://api.openalex.org/works?filter=")) return new Response(JSON.stringify({ results: [TWO_PREPRINTS, CITES_BACK] }), { status: 200 });
    if (String(url).includes(encodeURIComponent("https://doi.org/10.48550/arxiv.2403.00003"))) {
      return new Response(JSON.stringify({ id: W("W3"), cited_by_count: 3, referenced_works: [W("W2")] }), { status: 200 });
    }
    if (String(url).startsWith("https://api.openalex.org/works?search=")) {
      // The search for the first title lists the near miss first, then the paper; the search for the second, the near miss only.
      const first = decodeURIComponent(String(url)).startsWith(`https://api.openalex.org/works?search=${titles["2611.23346"]}`);
      return new Response(JSON.stringify({ results: first ? [NEAR_TITLE, UNDER_SSRN] : [NEAR_TITLE] }), { status: 200 });
    }
    return new Response("not found", { status: 404 });
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const lines = [];
    const { counts, edges, found } = await withoutWaiting(fetchCitations(["2501.00001", "2402.00002", "2403.00003", "2611.23346", "2404.00004"], { log: (line) => lines.push(line), titles }));
    // The paper under the SSRN DOI counts, with its citation of the first paper; the other is not indexed.
    assert.equal(found, 4);
    assert.deepEqual(counts, { "2501.00001": 12, "2402.00002": 30, "2403.00003": 3, "2611.23346": 4 });
    assert.deepEqual(edges.map(({ source, target }) => `${source}>${target}`).sort(), ["2402.00002>2501.00001", "2403.00003>2501.00001", "2501.00001>2402.00002", "2611.23346>2501.00001"]);
    // One request for the fifty at a time, one each for the three the filter did not return, then one
    // title search for each of the two still without a work; none for a paper without a title.
    assert.equal(asked.length, 6);
    assert.ok(asked[4].startsWith(`https://api.openalex.org/works?search=${encodeURIComponent(titles["2611.23346"])}&per-page=5&`), asked[4]);
    assert.ok(asked[5].startsWith(`https://api.openalex.org/works?search=${encodeURIComponent(titles["2404.00004"])}&per-page=5&`), asked[5]);
    for (const url of asked.slice(4)) assert.ok(url.includes("select=id,doi,cited_by_count,referenced_works,locations"), url);
    assert.deepEqual(lines, ["OpenAlex 5/5", "OpenAlex, one by one: 3/3", "OpenAlex, by title: 1/2 found", "OpenAlex, by title: 2/2"]);
  } finally {
    mock.timers.reset();
    mock.restoreAll();
  }
});

test("a spent daily budget is told from a rate limit that a backoff clears", () => {
  const answer = (remaining) => ({ status: 429, headers: new Headers(remaining === null ? {} : { "x-ratelimit-remaining": remaining }) });
  assert.equal(budgetSpent(answer("0")), true);
  assert.equal(budgetSpent(answer("12")), false);
  assert.equal(budgetSpent(answer(null)), false);
  assert.equal(budgetSpent({ status: 404 }), false);
  // The discovery scripts ask with it as the condition to give up on.
  assert.equal(ASK_OPENALEX.giveUp, budgetSpent);
});

// The OpenAlex work ids of arXiv ids, for asking which papers cite them (discover.mjs papers).
test("a seed gets the work it was merged into, and one the filter does not return is asked for by its own address", async () => {
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    const byAddress = /arxiv\.(\d{4}\.\d{5})\?select=/.exec(String(url));
    if (!byAddress) return new Response(JSON.stringify({ results: [TWO_PREPRINTS, CITES_BACK] }), { status: 200 });
    // The single-work address has the third seed, which the filter did not return; the fourth is not indexed.
    if (byAddress[1] === "2403.00003") return new Response(JSON.stringify({ id: W("W3"), locations: [{ landing_page_url: arxiv("2403.00003") }] }), { status: 200 });
    return new Response("not found", { status: 404 });
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const lines = [];
    const found = await withoutWaiting(workIdsOf(["2501.00001", "2402.00002", "2403.00003", "2404.00004"], { log: (line) => lines.push(line) }));
    // In the order asked; the seed that OpenAlex does not have is left out, not guessed.
    assert.deepEqual(found, [["2501.00001", "W2"], ["2402.00002", "W1"], ["2403.00003", "W3"]]);
    // One request for the fifty at a time, then one each for the two the filter did not return; the
    // credential and the fields are the tail of every address.
    assert.deepEqual(asked, [
      "https://api.openalex.org/works?filter=doi%3A10.48550%2Farxiv.2501.00001%7C10.48550%2Farxiv.2402.00002%7C10.48550%2Farxiv.2403.00003%7C10.48550%2Farxiv.2404.00004&per-page=50&select=id,doi,locations",
      `${OPENALEX}/${encodeURIComponent("https://doi.org/10.48550/arxiv.2403.00003")}?select=id,doi,locations`,
      `${OPENALEX}/${encodeURIComponent("https://doi.org/10.48550/arxiv.2404.00004")}?select=id,doi,locations`,
    ]);
    assert.deepEqual(lines, ["OpenAlex 4/4", "OpenAlex, one by one: 1/2 (2403.00003: found)", "OpenAlex, one by one: 2/2 (2404.00004: not indexed)"]);
    // With nothing to ask for, nothing is asked.
    asked.length = 0;
    assert.deepEqual(await withoutWaiting(workIdsOf([])), []);
    assert.deepEqual(asked, []);
  } finally {
    mock.timers.reset();
    mock.restoreAll();
  }
});

// A paper whose own address OpenAlex will not take (400: an id with a version, 422) and one whose
// title is too long to search for must not fail the sync of a thousand others.
test("a 400 or 422 for one paper counts as that paper not found, with a line in the log, and the rest goes on", async () => {
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    if (String(url).startsWith("https://api.openalex.org/works?filter=")) return new Response(JSON.stringify({ results: [] }), { status: 200 });
    if (String(url).includes("arxiv.2403.00003")) return new Response("bad request", { status: 400 });
    if (String(url).includes("arxiv.2404.00004")) return new Response(JSON.stringify({ id: W("W4"), cited_by_count: 7 }), { status: 200 });
    if (String(url).includes("arxiv.2405.00005")) return new Response("unprocessable", { status: 422 });
    if (String(url).startsWith("https://api.openalex.org/works?search=")) return new Response("too long", { status: 422 });
    return new Response("no", { status: 404 });
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const lines = [];
    const titles = { "2403.00003": "A title", "2405.00005": "B title", "2406.00006": "C title" };
    const { counts, edges, found, unfound } = await withoutWaiting(fetchCitations(["2403.00003", "2404.00004", "2405.00005", "2406.00006"], { log: (line) => lines.push(line), titles }));
    assert.equal(found, 1);
    assert.deepEqual(counts, { "2404.00004": 7 });
    assert.deepEqual(edges, []);
    // Each unfound paper says what OpenAlex answered: a 400 from its own address, a 422, a 404 after a title search.
    assert.deepEqual(unfound, [
      { id: "2403.00003", why: "not found by title (400 from OpenAlex)" },
      { id: "2405.00005", why: "not found by title (422 from OpenAlex)" },
      { id: "2406.00006", why: "not found by title (404 from OpenAlex)" },
    ]);
    assert.ok(lines.includes("2403.00003: OpenAlex answered 400 for the paper's own address; it counts as not found"));
    assert.ok(lines.includes("2405.00005: OpenAlex answered 422 for the paper's own address; it counts as not found"));
    assert.ok(lines.includes("2403.00003: OpenAlex answered 422 for the title search; the paper stays unfound"));
    assert.deepEqual(lines.filter((line) => line.startsWith("OpenAlex, by title")), ["OpenAlex, by title: 1/3", "OpenAlex, by title: 2/3", "OpenAlex, by title: 3/3"]);
  } finally {
    mock.timers.reset();
    mock.restoreAll();
  }
});
