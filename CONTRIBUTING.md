# Contributing to Awesome Verify

Awesome Verify collects research papers and open-source projects on AI-native quality care: verifying and preventing defects in what AI generates on the software workflow — checking that the specification says what the intent asked for, that the design follows the specification, that the code change is right (before and after it is produced: guardrails and sandboxes, static rules, AI review, unit tests, mutation, fuzzing, formal methods, penetration testing), that a feature behaves as specified, that a version can ship, and that what runs in production is watched and fed back into tests — together with the orchestration that decides what to verify and how to rule, and the benchmarks that measure these capabilities. Every entry was added by hand, after reading the paper or the repository, and carries a summary in English and Chinese.

Corrections are as welcome as additions. If a label fits badly, a summary is wrong, or a link is dead, open an issue or a pull request. Contributions written in English or Chinese are both fine. 纠错与新增同样欢迎；中英文投稿都可以。

The aim is a collection that covers the field completely and can be relied on. Completeness comes from comparing the collection with other curated lists and with what the papers cite; reliability from reading every entry before it is listed and from summaries that say what the source says — including when a project is no longer maintained, when its repository carries no license, or when its documentation makes a claim this collection has not verified.

## What belongs here

The subject is the care of what AI produces on a software workflow: paper methods and open-source tools that judge whether an output is right or keep a known defect pattern out. The collection is organized along the workflow — requirements, design, feature, code, release, runtime — with verification orchestration and benchmarks cutting across, and each entry labelled by how deep its verification goes (prevention, rules, semantic, dynamic, specialized) and how much of the inside the verifier sees (white-box, semantic white-box, grey-box, black-box).

The collection is a subset of a wider survey of the field; benchmarks as datasets, expert opinions, commercial products, standards and ecosystems, and learning resources stay in that survey's report and are not listed here.

### Papers

A paper belongs in the collection when its main subject is one of these:

- **Checking the specification against the intent**: traceability between intent, specification, design, code, and tests; requirement quality and intent consistency reviewed semantically. Generating requirements does not belong unless the contribution is verifiability.
- **Checking the design**: interface contracts and architecture rules, consistency between specification, design, and code, contract-based interface testing. Generating a design does not belong.
- **Checking a feature**: test-case quality review, functional, integration, and end-to-end testing, feature-level compatibility and performance checks.
- **Checking the code change and what derives from it**: prevention before code is produced (constraints at generation time, self-review before commit, agent guardrails, sandboxes); static analysis and deterministic rules; AI code review and semantic defect detection; unit test generation; mutation testing; fuzzing; formal verification of software; penetration testing of software.
- **Deciding whether a version can ship**: version-level system testing, release evidence, upgrade and compatibility checks, release drills.
- **Care after deployment**: canary and rollout verification, runtime monitoring and verification, root-cause analysis and escape attribution, turning production issues back into test cases, auditing agent trajectories.
- **Orchestrating verification**: verification routing, cross-checking with heterogeneous verifiers, quality-gate pipelines, and studies of verifier reliability — including whether an agent's own success claim can be trusted.
- **Measuring the care capabilities**: benchmarks for code reviewers, test generation, defect and vulnerability detection, formal proving and verifiers, and coding benchmarks used as external exams.
- **The surveys and studies that span most of the above** with no single stage they mainly serve.

Work from before language models is included when it did the same job: static analysis, architecture rules, mutation testing, fuzzing, formal verification, record-and-replay testing. Papers come from arXiv, conferences, and journals. Industry papers are included; their numbers are reported as their authors report them.

A paper does not belong when coding agents or software quality are only an example of a general method; when it reports a score on a general coding-agent leaderboard and says nothing about verifying or testing; when it is about LLM application-layer security (jailbreaks, harmful content, model red-teaming) rather than the security of software artifacts; when it repairs defects without saying anything about verifying the repair; or when it cannot be read. Because a paper's id here is its arXiv id, a paper that is not on arXiv cannot be listed even when it belongs by subject; such papers are noted in the issue that proposed them.

When the same work exists as two arXiv versions, only the fuller one is listed. Two papers by the same team on the same system are listed separately when they contribute different things, such as a research paper and the tool built from it.

### Projects

A project belongs when it is a repository that someone can clone, and when it does one of these for what AI generates:

- Reviews, analyzes, or tests code or other artifacts with a model or with deterministic rules: review bots, static analyzers, test generators, fuzzers, formal tools, penetration-testing agents.
- Keeps a problem from being produced: guardrails, sandboxes, policy engines for coding agents.
- Sits under such tools: contract and architecture rule engines, traceability tools, quality-gate and verification-routing pipelines, contract-testing and end-to-end testing frameworks, runtime verification and root-cause tools.

Projects are included under an open-source license. A repository whose code is public under another license is listed only as the official implementation of a paper in the collection (see below). A project whose code is not published is left out, as is an archived repository. A project must still work for a new user: one that its maintainers have deprecated or put in maintenance mode is listed only when people still look for it, and its summary repeats what its README says about its status.

Four boundaries are worth stating, because each one has been argued both ways:

- **General frameworks.** A linter, CI platform, or agent framework that is not about AI-generated code is listed when a project in this collection relies on it or its own documentation names such code as a use; a repository's topics count as its documentation. Their summaries say that they are general-purpose and what their documentation does or does not say about AI-generated code. Only the head of a class is listed — the most widely used complete tool, or the one a listed tool builds on.
- **Coding agents.** A general coding agent, harness, skill set, or orchestration desk is not listed; it is listed when its contribution is a verification capability, and then under that capability's stage.
- **Code without an open-source license.** A repository with no license file, or with a license that is not approved by the Open Source Initiative (such as CC-BY-4.0 on code), is listed when it is the official implementation of a paper in the collection. Its summary says which of the two it is, so that a reader checks before reusing the code.
- **The open-source part of a commercial product.** A CLI whose repository is open while the model-backed features run in the vendor's cloud is listed; its summary states where the open-source part ends.

Benchmarks are listed as papers. Their code repositories are not listed as projects unless they are maintained as a tool in their own right.

## How to add an entry / 如何新增

**The short way: open an issue.** On the [Issues page](https://github.com/skyseraph/awesome-verify/issues/new/choose), choose *Suggest a paper* or *Suggest a project* — both forms are in English and Chinese — and fill it in. A workflow reads the answers, fetches the metadata from arXiv or GitHub, and opens a **draft pull request** that holds the record, the synchronized metadata, the README, and the complete lists. A maintainer reviews it, completes what the form left open (usually the Chinese summary and a few labels), and merges. The website is rebuilt and published by every merge. If something is missing, the workflow says so on the issue; add it, then close and reopen the issue.

简单方式：在 Issues 页选择「推荐论文」或「推荐开源项目」表单并提交。工作流会读取答案、抓取 arXiv 或 GitHub 上的元数据，并自动开一个**草稿 PR**（含条目、元数据、重新生成的 README 与全量清单）。维护者审阅并补全（通常是中文摘要和少量标签）后合并，网站随每次合并自动重新发布。若信息不全，工作流会在 Issue 下说明缺什么；补全后关闭再重新打开该 Issue 即可。

**By hand: edit the data.** Add the record to `data/papers.json` or `data/projects.json` as described below, synchronize the metadata, run the checks, and open a pull request. The script behind the workflow also runs locally: `npm run add -- --answers answers.json --kind paper` takes a JSON file with the same answers as the form (for a project, `--kind project`), and `--dry-run` shows the result without writing anything. A file of answers names the fields of the form:

   ```json
   {
     "arxiv": "2406.12952",
     "nickname": "SWT-Bench",
     "facet-layer": ["Code care", "Benchmarks & evaluation"],
     "facet-contribution": ["Benchmark"],
     "facet-depth": ["Dynamic"],
     "facet-box": ["Black-box"],
     "summary": "SWT-Bench is a benchmark of GitHub issues with their official fixes and gold tests…",
     "summaryZh": "SWT-Bench 是一个由 GitHub issue、官方修复与黄金测试组成的基准……",
     "code": "https://github.com/logic-star-ai/SWT-Bench",
     "confirmation": ["confirmed"]
   }
   ```

**In bulk: draft, check, merge.** A batch of entries is written as draft records, checked with the awesome-tech skill's `check_records.mjs`, and merged with `merge_records.mjs`, which prints a plan first and writes only with `--write`. Papers are merged before projects, because a project's `paper` field points at a paper in the collection.

**What runs on its own.** A workflow refreshes stars, citation counts, and arXiv records every Monday, regenerates the lists, and republishes the website; it can also be started by hand from the Actions tab. New entries always go through a pull request.

## Repository layout

| Path | What lives there |
| :--- | :--- |
| `data/papers.json` | The curated notes for every paper: id, short name, summaries, labels, venue, code links |
| `data/projects.json` | The curated notes for every project: repository, summaries, labels, docs link, linked paper |
| `data/meta/` | Metadata synchronized from arXiv, GitHub, and OpenAlex; not edited by hand |
| `data/taxonomy.js` | The labels and their explanations, in English and Chinese |
| `scripts/` | Synchronization, validation, adding an entry, and the generators for the README and the lists, the issue forms, the figures, and the dark artwork |
| `site/` | The website: a Vite and React application that reads the same data |
| `README.md`, `PAPERS.md`, `PROJECTS.md` | Generated: the collection by care stage, and every paper and every project once, with its summary. A list too long for GitHub to render is split in one file per year (`PAPERS-<year>.md`), a year still too long into parts (`PAPERS-<year>-<n>.md`), and the list's own file is an index |
| `.github/ISSUE_TEMPLATE/` | The issue forms, generated from the taxonomy |
| `.github/workflows/` | The checks, the deployment, the intake of suggestions, the scheduled refresh, and a daily read of a blog tag (no blog is linked at present) |
| `assets/readme/` | The artwork of this README |

The two data files are organized by the batch in which entries were collected, not sorted. New records are inserted where the website would list them — a paper by the date arXiv first posted it, a project by stars — and nothing else in the file moves. The website and the generated lists sort themselves; the order of a file only affects review.

## Adding a paper

The workflow described under *How to add an entry* does these steps for a suggestion made by issue. By hand:

1. Add one record to `data/papers.json`:

   ```json
   {
     "id": "2406.12952",
     "nickname": "SWT-Bench",
     "added": "2026-12-26",
     "summary": "SWT-Bench is a benchmark built from GitHub issues in popular repositories, each with its official fix and the tests that cover it …",
     "summaryZh": "SWT-Bench 是一个由流行仓库中的 GitHub issue 构建的基准，每条 issue 带有官方修复与覆盖它的测试……",
     "facets": {
       "contribution": ["Benchmark"],
       "layer": ["Code care", "Benchmarks & evaluation"],
       "depth": ["Dynamic"],
       "box": ["Black-box"],
       "role": ["Classic", "Authoritative"],
       "novelty": ["Covered by surveys"]
     },
     "venue": "NeurIPS 2024",
     "code": ["https://github.com/logic-star-ai/SWT-Bench"]
   }
   ```

   - `id` is the arXiv identifier. `nickname` is the short name the paper uses for its system or benchmark; leave the key out when it has none.
   - `facets` holds the labels, described below. Every value must be one of the options that `data/taxonomy.js` lists for that dimension; `contribution` and `layer` need at least one value each. `depth` and `box` are filled only when the paper sits on one of the four stages that the domain map splits into levels; otherwise leave both keys out. Surveys and position papers carry no `role` and no `novelty`; leave those keys out too.
   - `code` lists the official repository or repositories, as HTTPS links. Leave the key out when the paper has none.
   - `venue` is optional: add it, as in `"venue": "NeurIPS 2024"`, only when a source states that the paper was accepted — the arXiv record's journal reference, the publisher, or the authors' own repository. An arXiv comment such as "Submitted to …" does not count; an explicit "Accepted at …" in the comment counts only when a curator has read it and written the venue, never for the automatic labelling of the website.

2. Fetch the metadata of the paper and its citations:

   ```bash
   npm run sync:papers      # writes data/meta/arxiv.json
   npm run sync:citations   # writes data/meta/citations.json; OPENALEX_API_KEY is optional
   ```

   A paper that arXiv cannot be reached for keeps the metadata from the previous sync, so a failed sync never empties an entry.

3. Run the checks below, and commit the changed files under `data/` together with the regenerated README catalog.

## Adding a project

The workflow described under *How to add an entry* does these steps for a suggestion made by issue. By hand:

1. Add one record to `data/projects.json`:

   ```json
   {
     "id": "keploy",
     "repo": "keploy/keploy",
     "name": "Keploy",
     "added": "2026-12-26",
     "summary": "Keploy (Apache-2.0) is an open-source tool that records API calls, database queries, and streaming events with eBPF and replays them as tests with data mocks …",
     "summaryZh": "Keploy（Apache-2.0 许可）是一个开源工具，用 eBPF 录制 API 调用、数据库查询与流事件，并把它们作为带数据 mock 的测试回放……",
     "facets": {
       "layer": ["Code care", "Design care"],
       "package": ["Tool or CLI"],
       "depth": ["Dynamic"],
       "box": ["Black-box"],
       "maturity": ["Production"],
       "governance": ["Company-backed"],
       "activity": ["High"]
     },
     "docs": "https://keploy.io"
   }
   ```

   - `id` is unique within the collection and is used in the page address; `repo` is the `owner/name` on GitHub, under its current name.
   - `facets` holds the labels; `layer` and `package` need at least one value each. `depth` and `box` follow the same rule as for papers.
   - `docs` is an HTTPS link to the documentation, or the empty string to fall back to the repository homepage. Use `null` when the project has no documentation worth linking.
   - `paper` is optional: the arXiv id of a paper in the collection whose official code this repository hosts. Add it only when the paper itself names the repository.
   - `tagline` is optional and is shown only when GitHub has no description for the repository.

2. Fetch the repository metadata. GitHub allows 60 requests per hour without a token, which is not enough for the whole collection:

   ```bash
   GITHUB_TOKEN=… npm run sync:projects
   ```

3. Run the checks below, and commit the changed files under `data/` together with the regenerated README catalog.

## Writing the summaries

Each entry has two summaries, `summary` in English and `summaryZh` in Chinese, each one line of up to 900 characters.

- Say what the work does and what it found. Give the key numbers as the authors report them, with the benchmark or setting they were measured on.
- Write in the third person and the present tense, and name the system as its paper or README names it.
- Do not praise, and do not predict: no "state-of-the-art" unless the paper claims it for a stated benchmark and date.
- Describe what the work claims, not whether the claim holds. When a paper reports its own limits, the summary may repeat them as the paper states them.
- For a project, start from what a user gets, and say so in the summary when the license is missing or unusual, when the model-backed part is not in the open-source repository, or when the project says of itself that it is not ready for a given use. Quote a claim as the project's own when it is one ("the README says").
- The Chinese summary carries the same content as the English one. Keep system names, product names, and established terms such as *test oracle*, *mutation testing*, *canary*, and *MCP* in English. 中文摘要与英文摘要内容相同；系统名、产品名与约定俗成的术语保留英文。

## Choosing the labels

Labels follow the dimensions in `data/taxonomy.js`, which also holds the explanation of every value, in both languages; the website shows the same texts next to each filter, and each group of the README prints the explanation of its stage. Read them before labeling. Label what an entry is about, not everything it touches.

For papers:

- **Contribution**: what the paper mainly adds. Several are allowed; a benchmark paper with a new agent system is both. `Empirical study` also covers large-scale comparisons or replications of existing tools.
- **Care stage**: the stage of the AI-native workflow the paper studies or builds. A paper can sit in several stages; label the ones it is about, not every stage its system happens to touch. Generating a requirement, a design, or a patch does not count — only checking it does. This is the dimension the README is grouped by.
- **Verification depth**: how deep the verification goes, from `Prevention` (changing the conditions of generation, blocking an action, guardrails, sandboxes) through `Rules` (deterministic checks; a model may write the rule) and `Semantic` (a model reads and judges without executing) to `Dynamic` (executing and observing) and `Specialized` (formal methods, fuzzing, penetration testing, performance and compatibility matrices). Fill it only when the paper sits on the requirements, design, feature, or code stage; release care, runtime care, verification orchestration, and benchmarks span depths and leave it empty.
- **Box type**: how much of the inside the verifier sees — `White-box` for structure it can read directly, `Semantic white-box` for a model that reads without executing, `Grey-box` for injected constraints and isolated runs, `Black-box` for verdicts from execution. Filled under the same rule as the depth; a cell takes its dominant box.
- **Role**: where the paper sits in the field, as judged during the survey — `Classic`, `Authoritative`, `Frontier`, `Latest`, or `Other`. A paper can carry several; `Other` does not mean unimportant. Surveys and position papers carry none.
- **Survey coverage**: whether the paper appeared after the cut-off of the newest survey covering its cell (`After the latest survey`) or on or before it (`Covered by surveys`). This dimension finds the work the surveys have not caught up with.

For projects:

- **Care stage**: the stages the project is built for; several are allowed. Label what it is built for, not every stage a user's workflow happens to pass through. This is the dimension the README is grouped by. `Whole lifecycle` is a paper label (for surveys) and is not offered for projects.
- **Packaging**: every form in which the project is delivered — `Framework`, `Library or SDK`, `Tool or CLI`, `Integration` (CI, GitHub Action, Git hook, MCP server, editor or agent plugin), `Application or platform`, `Service or environment` (a service, a sandbox, a container image, a runtime environment).
- **Verification depth** and **Box type**: as for papers, filled only on the four stages that are split into levels.
- **Maturity**: `Production` when the README says so or a company supports and releases it; `Experimental` for research code or a personal project still under development; `Proof of concept` when the authors call it a demonstration or a prototype; `Archived` when GitHub marks it so or it is in fact no longer maintained (an archived repository is not listed).
- **Governance**: who starts and maintains the project — `Company-backed` (including an open core), `Community` (outside a foundation), `Individual`, `Foundation`.
- **Activity**: how active the repository was over the last 90 days when it was surveyed — `High` for frequent commits with issues answered and releases coming, `Medium` for some but infrequent commits, `Low` for no commits.

## Before you open a pull request

Run the checks from the repository root. Node.js 24 or later is required; the scripts outside `site/` need no dependencies.

```bash
npm run validate                       # the collection against the taxonomy and the metadata
npm run readme                         # regenerate the README and the complete lists; --check fails when they are stale
npm run forms                          # regenerate the issue forms; --check fails when they are stale
npm run assets                         # regenerate the dark artwork; each script takes --check
npm test                               # unit tests over the data, the generators, and the site's pure modules
cd site && npm install && npm run build && cd ..   # the website builds
```

A pull request that changes the collection should contain the records under `data/`, the synchronized metadata under `data/meta/`, and the regenerated `README.md`, `PAPERS*.md`, and `PROJECTS*.md`.

Please do not edit `README.md` between `<!-- BEGIN GENERATED COUNTS -->` and `<!-- END GENERATED CATALOG -->`, nor `PAPERS.md`, `PROJECTS.md`, the `PAPERS-<year>[-<n>].md` files, the files in `.github/ISSUE_TEMPLATE/`, or any file ending in `-dark.svg`: all of them are generated, and the checks compare them with the generators' output.

## License

By contributing, you agree that your contributions to the code are licensed under the MIT License and your contributions to the curated data under `data/` — summaries, labels, and taxonomy — under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
