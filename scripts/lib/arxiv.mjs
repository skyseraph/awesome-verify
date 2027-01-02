// arXiv metadata for a list of paper ids: title, abstract, authors, dates, comments, journal
// reference, and categories. The export API serves 100 ids per request; when it is unreachable,
// each record is read from the OAI-PMH endpoint instead. Nothing here knows a topic.
import { decodeEntities, field, getText, sleep, squash } from "./http.mjs";

const API = "https://export.arxiv.org/api/query";
const OAI = "https://oaipmh.arxiv.org/oai";
const CHUNK = 100;
const PAUSE = 3_500; // arXiv asks for at most one request every three seconds
const ARXIV_ID = /^\d{4}\.\d{4,5}$/;

const parseDate = (value) => value.slice(0, 10);
const stripVersion = (url) => url.replace(/v\d+$/, "").split("/").pop();

// One <entry> of the Atom feed.
function parseEntry(entry) {
  return {
    id: stripVersion(field(entry, /<id>([^<]+)<\/id>/)),
    title: squash(decodeEntities(field(entry, /<title>([\s\S]*?)<\/title>/))),
    abstract: squash(decodeEntities(field(entry, /<summary>([\s\S]*?)<\/summary>/))),
    authors: [...entry.matchAll(/<author>\s*<name>([^<]+)<\/name>/g)].map((match) => decodeEntities(match[1].trim())),
    published: parseDate(field(entry, /<published>([^<]+)<\/published>/)),
    updated: parseDate(field(entry, /<updated>([^<]+)<\/updated>/)),
    comment: squash(decodeEntities(field(entry, /<arxiv:comment[^>]*>([\s\S]*?)<\/arxiv:comment>/))),
    journalRef: squash(decodeEntities(field(entry, /<arxiv:journal_ref[^>]*>([\s\S]*?)<\/arxiv:journal_ref>/))),
    primaryCategory: field(entry, /<arxiv:primary_category[^>]*term="([^"]+)"/),
    categories: [...entry.matchAll(/<category[^>]*term="([^"]+)"/g)].map((match) => match[1]),
    doi: field(entry, /<arxiv:doi[^>]*>([^<]+)<\/arxiv:doi>/),
  };
}

// One <record> of an OAI-PMH response, which carries the same fields under other names.
export function parseRecord(record) {
  const authors = [...record.matchAll(/<author>\s*<keyname>([^<]*)<\/keyname>\s*(?:<forenames>([^<]*)<\/forenames>)?/g)]
    .map((match) => [decodeEntities(match[2] ?? ""), decodeEntities(match[1] ?? "")].map((part) => part.trim()).filter(Boolean).join(" "));
  return {
    // The record names the paper in a bare <id> (2405.15793); an <arxiv:id> or an address form with a
    // version suffix (http://arxiv.org/abs/2405.15793v1) is read too, and the suffix dropped.
    id: stripVersion((record.match(/<(?:arxiv:)?id>([^<]+)<\/(?:arxiv:)?id>/) ?? [])[1] ?? ""),
    title: squash(decodeEntities(field(record, /<title>([\s\S]*?)<\/title>/))),
    abstract: squash(decodeEntities(field(record, /<abstract>([\s\S]*?)<\/abstract>/))),
    authors,
    published: field(record, /<created>([^<]+)<\/created>/).slice(0, 10),
    updated: field(record, /<updated>([^<]+)<\/updated>/).slice(0, 10),
    // The endpoint's format names the comment "comments"; a journal reference, when the record has
    // one, "journal-ref". Neither carries the arxiv: prefix the export API's feed uses.
    comment: squash(decodeEntities(field(record, /<(?:arxiv:)?comments?[^>]*>([\s\S]*?)<\/(?:arxiv:)?comments?>/))),
    journalRef: squash(decodeEntities(field(record, /<(?:arxiv:)?journal[-_]ref>([\s\S]*?)<\/(?:arxiv:)?journal[-_]ref>/))),
    primaryCategory: field(record, /<(?:arxiv:)?primary_category[^>]*term="([^"]+)"/),
    categories: field(record, /<categories>([^<]+)<\/categories>/).split(/\s+/).filter(Boolean),
    doi: field(record, /<arxiv:doi>([^<]+)<\/arxiv:doi>/),
  };
}

const parseFeed = (xml) => [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((match) => parseEntry(match[1]));

async function fetchChunk(ids, log) {
  const xml = await getText(`${API}?id_list=${ids.join(",")}&max_results=${ids.length}`, { fallbackToCurl: false, timeout: 40_000, log });
  const papers = parseFeed(xml);
  if (papers.length === 0) throw new Error(`arXiv returned no entries for ${ids[0]}`);
  return papers;
}

// Asked for in the format the endpoint lists for a paper, "arXiv"; asked for "arxiv" it answers
// cannotDisseminateFormat, which would read as "no record" for every paper.
async function fetchRecord(id, log) {
  const xml = await getText(`${OAI}?verb=GetRecord&identifier=oai:arXiv.org:${id}&metadataPrefix=arXiv`, { timeout: 120_000, log });
  const error = /<error code=["']([^"']*)["']>/.exec(xml);
  if (!error) return parseRecord(xml);
  if (error[1] === "idDoesNotExist") throw new Error(`arXiv OAI-PMH has no record ${id}`);
  // Anything else is wrong for every paper, not just this one: it ends the run rather than listing every record as missing.
  throw Object.assign(new Error(`arXiv OAI-PMH answered ${error[1]} for ${id}: ${squash(decodeEntities(xml.slice(error.index, error.index + 300)))}`), { fatal: true });
}

// Fetches every paper; ids that neither endpoint knows are reported in `missing`. When arXiv refuses
// the connection, the records not asked for yet are missing too (`unreachable` says why): the sync
// keeps what they had.
export async function fetchArxivPapers(ids, { log = () => {} } = {}) {
  const papers = {};
  const missing = [];
  let unreachable = null;
  for (let start = 0; start < ids.length; start += CHUNK) {
    const chunk = ids.slice(start, start + CHUNK).filter((id) => ARXIV_ID.test(id));
    let fetched = [];
    try {
      fetched = await fetchChunk(chunk, log);
    } catch (error) {
      log(`arXiv API failed for ${chunk[0]}… (${error.message}); falling back to OAI-PMH`);
      for (const [index, id] of chunk.entries()) {
        try {
          fetched.push(await fetchRecord(id, log));
          await sleep(3_000);
        } catch (recordError) {
          missing.push(id);
          log(`${id}: ${recordError.message}`);
          // A wrong format or a broken answer is every record's problem: the run ends here.
          if (recordError.fatal) throw recordError;
          // The endpoint refused the connection: the rest would be refused the same way.
          if (recordError.unreachable) {
            unreachable ??= recordError.message;
            missing.push(...chunk.slice(index + 1));
            break;
          }
        }
      }
    }
    for (const paper of fetched) papers[paper.id] = paper;
    for (const id of chunk) if (!papers[id]) missing.push(id);
    if (unreachable) {
      missing.push(...ids.slice(start + chunk.length).filter((id) => ARXIV_ID.test(id)));
      break;
    }
    if (start + CHUNK < ids.length) await sleep(PAUSE);
  }
  return { papers, missing: [...new Set(missing)], unreachable };
}
