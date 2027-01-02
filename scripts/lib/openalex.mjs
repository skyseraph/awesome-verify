// OpenAlex, for the collection and for discovery. The collection asks the citation count of its
// papers and the citations among them: works are looked up by their arXiv DOI, fifty at a time,
// then one by one where the filter misses them, then by title where the DOI is another one's. The
// discovery scripts ask the OpenAlex work id of an arXiv id, for asking which papers cite it.
// Nothing here knows a topic. Without an API key OpenAlex allows a small daily budget per address:
// set OPENALEX_API_KEY (or OPENALEX_MAILTO) for more.
import { getJson, headerOf, sleep } from "./http.mjs";

export const OPENALEX = "https://api.openalex.org/works";
const CHUNK = 50;
const SELECT = "id,doi,cited_by_count,referenced_works,locations";
// What the discovery scripts need of a work: the arXiv ids it is known under.
const PLACES = "id,doi,locations";

// A credential for OpenAlex, when one is set, as the tail of the address it goes into.
const credential = process.env.OPENALEX_API_KEY ? `api_key=${encodeURIComponent(process.env.OPENALEX_API_KEY)}&` : process.env.OPENALEX_MAILTO ? `mailto=${encodeURIComponent(process.env.OPENALEX_MAILTO)}&` : "";
// The address of a request: the credential, then the fields asked for. The discovery scripts
// build their addresses with it too, so that one key serves every request.
export const ask = (url, select = SELECT) => `${url}${url.includes("?") ? "&" : "?"}${credential}select=${select}`;

// A spent daily budget comes back as a 429 like any other rate limit, and is told apart by a
// header: no wait of this script clears it within a run. The discovery scripts stop at once on it,
// since every query finished before it is cached under --out and the next run goes on from there.
export const budgetSpent = (error) => error.status === 429 && headerOf(error, "x-ratelimit-remaining") === "0";
export const ASK_OPENALEX = { retries: 8, giveUp: budgetSpent, log: console.error };

const ARXIV_DOI = /^https:\/\/doi\.org\/10\.48550\/arxiv\.(\d{4}\.\d{4,5})$/i;
const ARXIV_LANDING = /arxiv\.org\/abs\/(\d{4}\.\d{4,5})/i;
const doiOf = (id) => `https://doi.org/10.48550/arxiv.${id}`;
const openalexId = (url) => url.replace("https://openalex.org/", "");

// Every arXiv id a work is known under: its DOI when that is an arXiv DOI, then each arXiv location.
export const arxivIdsOf = (work) => [...new Set([
  (work.doi ?? "").match(ARXIV_DOI)?.[1],
  ...(work.locations ?? []).map((location) => (location.landing_page_url ?? "").match(ARXIV_LANDING)?.[1]),
].filter(Boolean))];

// The arXiv id of a work: from its DOI, or else from its first arXiv location.
export function arxivIdOf(work) {
  return arxivIdsOf(work)[0] ?? null;
}

// OpenAlex answers a DOI filter with the work that DOI was merged into, whose own DOI is often the
// journal's; so a work is attributed to the id that was asked for among all of its arXiv ids, not
// to the first one it lists. A survey posted as two preprints would otherwise be counted under the
// preprint the collection does not have. `wanted` is the set of the ids asked for.
export const requestedIdOf = (work, wanted) => arxivIdsOf(work).find((candidate) => wanted.has(candidate)) ?? null;

// A work OpenAlex filed under another DOI (an SSRN or a journal one), with the preprint as one of its
// locations, is reached neither by the DOI filter nor by the single-work address of the arXiv DOI;
// it is looked up by title. Among the results it counts for the paper only when it lists that
// paper's arXiv id itself: a work of a similar title is another paper.
export const foundByTitle = (results, id) => (results ?? []).find((candidate) => arxivIdsOf(candidate).includes(id)) ?? null;

async function fetchWorks(ids, select, options) {
  const wanted = new Set(ids);
  const filter = `doi:${ids.map((id) => `10.48550/arxiv.${id}`).join("|")}`;
  const payload = await getJson(ask(`${OPENALEX}?filter=${encodeURIComponent(filter)}&per-page=${CHUNK}`, select), options);
  const found = new Map();
  for (const work of payload.results ?? []) {
    const id = requestedIdOf(work, wanted);
    if (id) found.set(id, work);
  }
  return found;
}

// The answers that mean the address asked for is not a work OpenAlex has: a 404 says the paper is
// not indexed yet, a 400 or 422 that the address was not to its taste (an id with a version suffix,
// a title too long to search for). The paper counts as not found; the rest goes on.
const NOT_A_WORK = new Set([400, 404, 422]);

// Some works are not reached through the DOI filter at all, although the single-work address has
// them; those are asked for one by one. `why` says what OpenAlex answered when it has none.
async function fetchWork(id, { log = () => {}, select = SELECT, ...options } = {}) {
  try {
    return { work: await getJson(ask(`${OPENALEX}/${encodeURIComponent(doiOf(id))}`, select), options), why: null };
  } catch (error) {
    if (!NOT_A_WORK.has(error.status)) throw error;
    // A 404 is the ordinary "not indexed yet"; the other two are worth a line each.
    if (error.status !== 404) log(`${id}: OpenAlex answered ${error.status} for the paper's own address; it counts as not found`);
    return { work: null, why: `${error.status} from OpenAlex` };
  }
}

// The OpenAlex work id of each arXiv id asked for, as [arXiv id, work id] in the order asked; an id
// that OpenAlex does not have is left out, not guessed. Asks as the discovery scripts do: a spent
// daily budget ends the search at once (ASK_OPENALEX).
export async function workIdsOf(arxivIds, { log = () => {}, ...rest } = {}) {
  const options = { ...ASK_OPENALEX, ...rest, log };
  const found = new Map();
  for (let start = 0; start < arxivIds.length; start += CHUNK) {
    const chunk = arxivIds.slice(start, start + CHUNK);
    for (const [id, work] of await fetchWorks(chunk, PLACES, options)) found.set(id, openalexId(work.id));
    log(`OpenAlex ${Math.min(start + CHUNK, arxivIds.length)}/${arxivIds.length}`);
    await sleep(1_500);
  }
  const missing = arxivIds.filter((id) => !found.has(id));
  for (const [index, id] of missing.entries()) {
    const { work } = await fetchWork(id, { ...options, log, select: PLACES });
    if (work?.id) found.set(id, openalexId(work.id));
    log(`OpenAlex, one by one: ${index + 1}/${missing.length} (${id}: ${work ? "found" : "not indexed"})`);
    await sleep(1_000);
  }
  return arxivIds.filter((id) => found.has(id)).map((id) => [id, found.get(id)]);
}

// The citation count of each paper, by arXiv id, and the citations among them: a reference to
// another work of the map is an edge from the citing paper to the cited one. `works` maps an arXiv
// id to its work, as fetchCitations attributed them.
export function citationsOf(works) {
  const counts = {};
  const openalexToArxiv = new Map([...works].map(([id, work]) => [openalexId(work.id), id]));
  const edges = [];
  for (const [source, work] of works) {
    counts[source] = work.cited_by_count ?? 0;
    for (const reference of work.referenced_works ?? []) {
      const target = openalexToArxiv.get(openalexId(reference));
      if (target && target !== source) edges.push({ source, target, verifiedBy: "openalex" });
    }
  }
  return { counts, edges };
}

// Returns counts by arXiv id and the edges among the requested ids. `titles` maps an arXiv id to its
// title, for the papers that only a title search finds. A paper OpenAlex does not answer for is left
// out of `counts` and named in `unfound`, with what it answered: the sync keeps the count the paper
// had, since a lookup that fails must not read as zero citations.
export async function fetchCitations(ids, { log = () => {}, titles = {} } = {}) {
  const options = { retries: 8, log };
  const works = new Map();
  const unfound = new Map();
  for (let start = 0; start < ids.length; start += CHUNK) {
    const chunk = ids.slice(start, start + CHUNK);
    for (const [id, work] of await fetchWorks(chunk, SELECT, options)) works.set(id, work);
    log(`OpenAlex ${Math.min(start + CHUNK, ids.length)}/${ids.length}`);
    await sleep(1_500);
  }
  const missing = ids.filter((id) => !works.has(id));
  for (const [index, id] of missing.entries()) {
    const { work, why } = await fetchWork(id, { ...options, log });
    if (work?.id) works.set(id, work);
    else unfound.set(id, why ?? "not indexed");
    if ((index + 1) % 10 === 0 || index === missing.length - 1) log(`OpenAlex, one by one: ${index + 1}/${missing.length}`);
    await sleep(1_000);
  }
  // The papers still without a work are looked up by title, when the collection has one; a title
  // search returns works of similar titles too, so only one that lists the arXiv id counts.
  const byTitle = ids.filter((id) => !works.has(id) && titles[id]);
  for (const [index, id] of byTitle.entries()) {
    let work = null;
    try {
      const results = await getJson(ask(`${OPENALEX}?search=${encodeURIComponent(titles[id])}&per-page=5`), options);
      work = foundByTitle(results.results, id);
    } catch (error) {
      if (!NOT_A_WORK.has(error.status)) throw error;
      log(`${id}: OpenAlex answered ${error.status} for the title search; the paper stays unfound`);
    }
    if (work) works.set(id, work);
    else unfound.set(id, `not found by title (${unfound.get(id) ?? "not indexed"})`);
    // A rare path, so every search is reported, found or not.
    log(`OpenAlex, by title: ${index + 1}/${byTitle.length}${work ? " found" : ""}`);
    await sleep(1_000);
  }
  const { counts, edges } = citationsOf(works);
  return { counts, edges, found: works.size, unfound: [...unfound].map(([id, why]) => ({ id, why })) };
}
