import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { fetchArxivPapers, parseRecord } from "./lib/arxiv.mjs";
import { withoutWaiting } from "./lib/testing.mjs";

// The shape of a record as arXiv's OAI-PMH endpoint serves it in its "arXiv" format (checked against
// the live endpoint on 2026-12-28): the paper is named in a bare <id>, without a version, the
// authors sit in an <authors> block, the comment is <comments>, the categories one space-separated list.
const FIRST_AUTHOR = String.fromCodePoint(74, 111, 104, 110, 32, 89, 97, 110, 103);
const SECOND_AUTHOR = String.fromCodePoint(67, 97, 114, 108, 111, 115, 32, 69, 46, 32, 74, 105, 109, 101, 110, 101, 122);
const oai = ({ id = "2405.15793", versioned = false, error = null } = {}) => `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
    <responseDate>2026-12-21T11:11:18Z</responseDate>
    <request verb="GetRecord" identifier="oai:arXiv.org:${id}" metadataPrefix="arXiv">http://oaipmh.arxiv.org/oai</request>
    ${error ? `<error code='${error}'>${error === "idDoesNotExist" ? "No record found" : "Did not recognize requested format"}</error>` : `<GetRecord>
        <record>
            <header>
                <identifier>oai:arXiv.org:${id}</identifier>
                <datestamp>2024-11-13</datestamp>
                <setSpec>cs:cs:SE</setSpec>
            </header>
            <metadata>
                <arXiv xmlns="http://arxiv.org/OAI/arXiv/">
                    <id>${id}${versioned ? "v2" : ""}</id>
                    <created>2024-11-11</created>
                    <updated>2024-11-13</updated>
                    <authors>
                        <author>
                            <keyname>Yang</keyname>
                            <forenames>John</forenames>
                        </author>
                        <author>
                            <keyname>Jimenez</keyname>
                            <forenames>Carlos E.</forenames>
                        </author>
                    </authors>
                    <title>SWE-agent: Agent-Computer Interfaces Enable  Automated   Software &amp; Engineering</title>
                    <categories>cs.SE cs.AI cs.CL</categories>
                    <comments>Code, data, and demo available at https://swe-agent.com</comments>
                    <license>http://creativecommons.org/licenses/by/4.0/</license>
                    <abstract>Language model (LM) agents are increasingly used
                        to automate tasks.</abstract>
                </arXiv>
            </metadata>
        </record>
    </GetRecord>`}
</OAI-PMH>
`;

test("a record of the OAI-PMH endpoint is read in the same shape as the export API gives", () => {
  const record = parseRecord(oai());
  // The bare id, exactly as the collection knows the paper.
  assert.equal(record.id, "2405.15793");
  assert.equal(record.title, "SWE-agent: Agent-Computer Interfaces Enable Automated Software & Engineering");
  assert.equal(record.abstract, "Language model (LM) agents are increasingly used to automate tasks.");
  // Forenames first, as the export API writes them.
  assert.deepEqual(record.authors, [FIRST_AUTHOR, SECOND_AUTHOR]);
  assert.equal(record.published, "2024-11-11");
  assert.equal(record.updated, "2024-11-13");
  assert.equal(record.comment, "Code, data, and demo available at https://swe-agent.com");
  assert.equal(record.journalRef, "");
  assert.deepEqual(record.categories, ["cs.SE", "cs.AI", "cs.CL"]);
});

test("a version suffix on the id is dropped, whether in a bare <id>, an <arxiv:id>, or an address", () => {
  assert.equal(parseRecord(oai({ id: "2408.12345", versioned: true })).id, "2408.12345");
  assert.equal(parseRecord(oai().replace("<id>2405.15793</id>", "<arxiv:id>2405.15793v3</arxiv:id>")).id, "2405.15793");
  assert.equal(parseRecord(oai().replace("<id>2405.15793</id>", "<id>http://arxiv.org/abs/2405.15793v1</id>")).id, "2405.15793");
});

// The export API is out of reach (it answers 404, a final error), so every record is read from the
// OAI-PMH endpoint; fetch is answered from here, and the pauses are skipped.
async function withArxiv(answered, run) {
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    const response = answered(String(url));
    return response instanceof Response ? response : new Response(response, { status: 200 });
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    return { asked, result: await withoutWaiting(run()) };
  } finally {
    mock.timers.reset();
    mock.restoreAll();
  }
}

test("when the export API fails, every paper is read from the OAI-PMH endpoint, in its own format", async () => {
  const lines = [];
  const { asked, result } = await withArxiv((url) => {
    if (url.startsWith("https://export.arxiv.org/api/query")) return new Response("not found", { status: 404 });
    assert.match(url, /metadataPrefix=arXiv$/, url);
    if (url.includes("oai:arXiv.org:2408.12345")) return oai({ id: "2408.12345", versioned: true });
    if (url.includes("oai:arXiv.org:2401.00001")) return oai({ id: "2401.00001", error: "idDoesNotExist" });
    return oai();
  }, () => fetchArxivPapers(["2405.15793", "2408.12345", "2401.00001"], { log: (line) => lines.push(line) }));
  // Both records under the id the collection knows, the version dropped; the unknown one is missing.
  assert.deepEqual(Object.keys(result.papers), ["2405.15793", "2408.12345"]);
  assert.equal(result.papers["2408.12345"].id, "2408.12345");
  assert.deepEqual(result.missing, ["2401.00001"]);
  assert.equal(result.unreachable, null);
  // The export API once for the chunk, then the endpoint once for each paper of it.
  assert.equal(asked.length, 4);
  assert.ok(asked[1].includes("identifier=oai:arXiv.org:2405.15793&metadataPrefix=arXiv"));
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^arXiv API failed for 2405\.15793… \(404 .* for https:\/\/export\.arxiv\.org\/api\/query\?id_list=2405\.15793,2408\.12345,2401\.00001&max_results=3\); falling back to OAI-PMH$/);
  assert.equal(lines[1], "2401.00001: arXiv OAI-PMH has no record 2401.00001");
});

test("an answer that is wrong for every paper ends the run instead of listing each as missing", async () => {
  const lines = [];
  const { result } = await withArxiv((url) => (url.startsWith("https://export.arxiv.org") ? new Response("no", { status: 404 }) : oai({ error: "cannotDisseminateFormat" })), () => fetchArxivPapers(["2405.15793"], { log: (line) => lines.push(line) }).catch((error) => ({ failed: error.message })));
  assert.match(result.failed, /arXiv OAI-PMH answered cannotDisseminateFormat for 2405.15793/);
});
