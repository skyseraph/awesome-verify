<div align="center">

<a href="https://skyseraph.github.io/awesome-verify/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/logo-dark.svg">
    <img src="assets/readme/logo.svg" alt="Awesome Verify — AI-Native Quality Care" width="520">
  </picture>
</a>

<a href="https://skyseraph.github.io/awesome-verify/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/website-entry-dark.svg">
    <img src="assets/readme/website-entry.svg" alt="Explore the care workflow — browse papers, compare projects, and follow citations on the Awesome Verify website" width="100%">
  </picture>
</a>

</div>

## Start here

Awesome Verify collects **research papers and open-source projects for AI-native quality care**: verifying and preventing defects in what AI generates on the software workflow. It asks, at every point where intent is turned into a specification, a design, a code change, a feature, and a version, whether the output is what was asked for — and it goes on after deployment, watching what runs and feeding production problems back into tests. The means span five depths, from preventing a problem before the code is produced to formal verification and penetration testing. This is where the coding-agent guardrails, review bots, test generators, fuzzers, verifiers, and quality gates live, and where the work on who checks the verifiers lives too.

<!-- BEGIN GENERATED COUNTS -->

**1365 research papers · 837 open-source projects**

<!-- END GENERATED COUNTS -->

Every entry was read and summarized by hand, in English and Chinese, and labeled along the dimensions of a shared taxonomy. The website lets you combine those dimensions to find the work that matches your interests; this README lists everything along one of them.

| Looking for… | Start with… |
| :--- | :--- |
| The complete lists | [All papers](PAPERS.md) — an index of the files per year — and [All projects](PROJECTS.md): every entry of the collection with its summary, each listed once. |
| A testing bot to try | [Projects](https://skyseraph.github.io/awesome-verify/projects/) — tick a care stage, then the verification depth **Dynamic**; or search `agent` or `bot`. The combinations are in [Finding the testing bots](#finding-the-testing-bots). |
| A paper to build on | [Papers](https://skyseraph.github.io/awesome-verify/papers/) — filter by care stage, verification depth, box type, role, survey coverage, and contribution. |
| Work the surveys have not caught up with | Papers with survey coverage **After the latest survey**. |
| The open problem of the field | Papers in **Verification orchestration**: who checks the verifiers — judge reliability, false-positive control, trust in an agent's own success claim. |
| Connections between papers | [Citation graph](https://skyseraph.github.io/awesome-verify/graph/) and [code graph](https://skyseraph.github.io/awesome-verify/graph/code/) — search for a node, zoom, and pan. |
| The whole field, beyond papers and code | The full tech-insight report, [AI Native 质量看护](../v1.0-2026-12-26/report.md) (in the local insight directory beside this repository; not published with it), and its sections: [domain map](../v1.0-2026-12-26/01-domain-map.md), [technology summary](../v1.0-2026-12-26/02-tech-summary.md), [strategy](../v1.0-2026-12-26/03-strategy.md), [outlook](../v1.0-2026-12-26/04-outlook.md), [business ideas](../v1.0-2026-12-26/05-business-ideas.md), [glossary](../v1.0-2026-12-26/glossary.md), and the [catalog](../v1.0-2026-12-26/catalog/README.md) of everything surveyed. |

## Map of the field

Each list in this README is organized along **one dimension**: the **care stage**, the point of the AI-native software workflow that a paper studies or a project is built for. Nine stages follow the workflow from intent to production, with two that cut across every stage and one for work that spans all of them. Papers use all nine; projects use the first eight, since the whole lifecycle is for surveys and studies, which are papers. For every other dimension, visit the [website](https://skyseraph.github.io/awesome-verify/), where filters combine.

**Where does the work sit?** Five stages follow the workflow in order: what is written into the specification is checked against the intent, the design against the specification, the code change and everything that derives from it, the feature as it behaves, and the version as a whole. After deployment, runtime care closes the loop. Two stages cut across all of them: orchestration decides what to verify and how to rule, and benchmarks measure the care capabilities themselves. Work that spans most stages without serving one sits under the whole lifecycle.

| Stage | The question it answers |
| :--- | :--- |
| **Requirements care** | Is what is written into the specification what the intent asked for — traceability, requirement quality, intent consistency? |
| **Design care** | Does the design follow the specification and does the architecture hold — contracts, rules, consistency, interface testing? |
| **Feature care** | Does the feature behave as specified, and do its tests really test it — case quality, functional, integration, and end-to-end testing? |
| **Code care** | Is the code change right — prevention, guardrails, static rules, AI review, unit tests, mutation, fuzzing, formal methods, penetration testing? |
| **Release care** | Can the version ship — system tests, release evidence, upgrade and compatibility checks, release drills? |
| **Runtime care** | What happens after deployment — canary and rollout verification, root-cause analysis, escape attribution, auditing agent trajectories? |
| **Verification orchestration** | What to verify, in what order, with which verifier, and how to rule — routing, cross-checking, quality gates, verifier reliability? |
| **Benchmarks & evaluation** | How is a care capability itself measured — benchmarks for reviewers, test generation, defect and vulnerability detection, formal proving? |
| **Whole lifecycle** (papers only) | What spans most stages with no single stage it mainly serves — surveys and studies of the whole? |

Jump to the papers: [Requirements care](#requirements-care) · [Design care](#design-care) · [Feature care](#feature-care) · [Code care](#code-care) · [Release care](#release-care) · [Runtime care](#runtime-care) · [Verification orchestration](#verification-orchestration) · [Benchmarks & evaluation](#benchmarks--evaluation) · [Whole lifecycle](#whole-lifecycle)

A paper or project can sit under several stages and then appears in each of them. Inclusion is decided by reading the paper or the repository, not by keyword matches.

### Reading a cell: care stage × verification depth × box type

The domain map in the report is a grid: the care stages across, five **verification depths** down, and every cell labelled with its dominant **box type**. The collection carries the same three axes as three dimensions, so one cell of the map is one filter combination.

**Verification depth** — how deep the verification goes:

| Depth | What it is |
| :--- | :--- |
| **Prevention** | Changing the conditions of generation or blocking a dangerous action before the problem is produced: constraints injected at generation time, self-review before commit, agent guardrails, sandboxes. |
| **Rules** | Deterministic checks: static analysis, type and dependency checks, architecture and contract rules, trace-link integrity. A model may help write the rule; the verdict comes from a deterministic engine. |
| **Semantic** | A model reads the artifact and judges without executing: code review, requirement or test-case quality review, consistency checks, semantic defect detection. The conclusion is probabilistic. |
| **Dynamic** | Executing the artifact and observing behaviour: unit, interface, integration, and end-to-end tests, test oracles, mutation, differential and regression testing. |
| **Specialized** | Domain-deep verification: formal verification and proof, fuzzing, penetration testing, performance and compatibility matrices. |

**Box type** — how much of the inside the verifier sees. *White-box*: it works on structure it can see directly (source, types, dependency graphs, formal specifications); the rules depth is mostly white-box. *Semantic white-box*: a model reads the artifact and reasons without executing — it sees the inside as white-box testing does, but its verdict is a probabilistic judgement. *Grey-box*: constraints or guardrails are injected into generation or execution, or the run is isolated, without full visibility of the artifact; the prevention depth is grey-box. *Black-box*: the verdict comes from executing and observing — tests, fuzzing, penetration testing.

Only four stages are split into depths. Release care, runtime care, verification orchestration, and benchmarks span several depths and carry no depth or box label; an entry there leaves the two dimensions empty. That is the map's convention, not a missing label.

| Stage | Depths, in order | Dominant box of each depth |
| :--- | :--- | :--- |
| Requirements care | Rules · Semantic | white-box · semantic white-box |
| Design care | Rules · Semantic · Dynamic | white-box · semantic white-box · black-box |
| Feature care | Semantic · Dynamic · Specialized | semantic white-box · black-box · black-box |
| Code care | Prevention · Rules · Semantic · Dynamic · Specialized | grey-box · white-box · semantic white-box · black-box · white-box |
| Release care · Runtime care · Verification orchestration · Benchmarks & evaluation | span the depths | — |

A cell's box is its dominant one and a coarse label: in the specialized depth, formal methods are white-box while fuzzing and penetration testing are black-box, and the cell is labelled white-box.

<!-- BEGIN GENERATED CATALOG -->

## Papers

[Filter papers on the website →](https://skyseraph.github.io/awesome-verify/papers/)

Grouped by care stage and ordered by first publication on arXiv, newest first. A paper appears under every stage it studies. Conference labels reflect the venue recorded in the collection; unlabelled papers are arXiv preprints.

### Requirements care

Checking that what is written into the specification is what the intent asked for: traceability between intent, specification, design, code and tests, and semantic review of requirement quality and intent consistency. Generating requirements itself does not count.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Preserving Developer Intent in AI-Assisted Software Engineering: A Vision and a Research Roadmap](https://arxiv.org/abs/2612.14807) | 2026 | arXiv preprint |
| [Cost-Effective Maintenance of Requirements-Test Alignment via Quantized LLMs](https://arxiv.org/abs/2612.06203) | 2026 | ICSME 2026 |
| [ImReq: An LLM-Powered Tool for Assessing and Improving Software Requirements Quality](https://arxiv.org/abs/2611.36969) | 2026 | APSEC 2026 Demonstrations |
| [Interactive Prompting Assistant: Just-in-Time Requirement Clarification for Agentic Software Development](https://arxiv.org/abs/2611.35585) | 2026 | arXiv preprint |
| [Validating Multi-Model AI-Generated Acceptance Criteria in Requirements Engineering](https://arxiv.org/abs/2611.32374) | 2026 | VeriFAI 2026 |
| [Rethinking Requirement-to-Code Traceability Through Single-Agent and Multi-Agent Approaches](https://arxiv.org/abs/2611.09162) | 2026 | arXiv preprint |
| [Ask the Peers: Ranking NFR Coverage Gaps for Requirements Review](https://arxiv.org/abs/2611.23296) | 2026 | PROFES 2026 |
| [Early Prediction of Cross-Service Implementation Scope: Evidence and Limits from Multiple Microservice Projects](https://arxiv.org/abs/2610.39640) | 2026 | arXiv preprint |
| [MARQ: A Modular, LLM-Agnostic Requirement Quality Assessor Infused with Systems Engineering Knowledge](https://arxiv.org/abs/2610.36234) | 2026 | arXiv preprint |
| [Multimodal Requirements Traceability Link Recovery in Industrial Settings](https://arxiv.org/abs/2610.34503) | 2026 | APSEC 2026 |
| [DRILS: Dependency-based Requirement Change Impact Analysis Using LLMs](https://arxiv.org/abs/2610.33920) | 2026 | arXiv preprint |
| [Don't Guess, Just Ask: Evaluating Interactive Requirement Clarification for Repository-Level Software Development](https://arxiv.org/abs/2610.13022) | 2026 | arXiv preprint |
| [The EPIC Framework for Spec-Driven Development](https://arxiv.org/abs/2610.07534) | 2026 | arXiv preprint |
| [Eliciting Specifications: When Does Interactive Clarification Help?](https://arxiv.org/abs/2610.22382) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [On the Impact of Requirement Smells in LLM-Based Code Generation](https://arxiv.org/abs/2609.29208) | 2026 | PROFES 2026 |
| [Two Truths and A Lie? Benchmarking Off-the-Shelf LLMs for Requirements Quality Assessment: Performance, False Alarms, and Misses](https://arxiv.org/abs/2609.03230) | 2026 | arXiv preprint |
| [Spec-Driven Development as Prescribed and as Practiced](https://arxiv.org/abs/2608.25202) | 2026 | arXiv preprint |
| [Human-AI Collaboration in Requirements Engineering: Evidence of the Negative Effect of LLMs on Requirements Inspection](https://arxiv.org/abs/2608.21298) | 2026 | arXiv preprint |
| [Large Language Models for Requirements Engineering: A Cross-Task Empirical Evaluation](https://arxiv.org/abs/2608.21531) | 2026 | arXiv preprint |
| [Measuring What a Specification Determines: A Formal Semantic-Block Model and an Execution-Judged Benchmark](https://arxiv.org/abs/2608.19475) | 2026 | arXiv preprint |
| [TraceDev: A Traceability-Driven Multi-agent Framework for Requirement-to-Code Development](https://arxiv.org/abs/2607.18886) | 2026 | ISSTA 2026 |
| [A Retrieval-Augmented Framework for Detecting and Resolving Pragmatic Ambiguities in Natural Language Requirements](https://arxiv.org/abs/2607.04436) | 2026 | arXiv preprint |
| [Epic-Organized vs. Requirement-Aligned Gherkin: An Empirical Evaluation of LLM-Based Acceptance Criteria Generation](https://arxiv.org/abs/2607.01980) | 2026 | SEET 2026 |
| [Underspecification does not imply Incoherence: The Risks of Semantic Collapse in Coding Models](https://arxiv.org/abs/2607.01953) | 2026 | arXiv preprint |
| [ClarifyCodeBench: Evaluating LLMs on Clarifying Ambiguous Requirements for Code Generation](https://arxiv.org/abs/2607.00711) | 2026 | arXiv preprint |
| [Citation Discipline in Spec-Driven Development: A Cross-Model Empirical Study of Output Determinism and Automated Hallucination Detection in LLM-Generated Code](https://arxiv.org/abs/2606.30689) | 2026 | arXiv preprint |
| [Trust-Aware Multi-Agent Traceability: Confidence-Calibrated Knowledge Graphs for Consistent Software Artifact Management](https://arxiv.org/abs/2606.17203) | 2026 | MECO 2026 |
| [How Requirements Quality Makes (or Breaks) Traceability Link Recovery](https://arxiv.org/abs/2606.11834) | 2026 | IEEE RE 2026 |
| [AI-Driven Test Case Generation from Natural Language Requirements: A Survey of Techniques and Research Gaps](https://arxiv.org/abs/2606.06563) | 2026 | arXiv preprint |
| [Think Harder and Don't Overlook Your Options: Revisiting Issue-Commit Linking with LLM-Assisted Retrieval](https://arxiv.org/abs/2605.00447) | 2026 | arXiv preprint |
| [R2Code: A Self-Reflective LLM Framework for Requirements-to-Code Traceability](https://arxiv.org/abs/2604.22432) | 2026 | COMPSAC 2026 |
| [Clarity Is Not Assumed: Understanding LLM-Based Code Generation under Ambiguous Requirements](https://arxiv.org/abs/2604.21505) | 2026 | ASE 2026 |
| [Bridging the Gap between User Intent and LLM: A Requirement Alignment Approach for Code Generation](https://arxiv.org/abs/2604.16198) | 2026 | ASE 2026 |
| [The Specification Gap: Coordination Failure Under Partial Knowledge in Code Agents](https://arxiv.org/abs/2603.24284) | 2026 | arXiv preprint |
| [ReqToCode: Embedding Requirements Traceability as a Structural Property of the Codebase](https://arxiv.org/abs/2603.13999) | 2026 | arXiv preprint |
| [Enhancing Requirements Traceability Link Recovery: A Novel Approach with T-SimCSE](https://arxiv.org/abs/2603.11800) | 2026 | arXiv preprint |
| [QUARE: Quality-Aware Requirements Analysis through Multi-Agent Dialectical Negotiation](https://arxiv.org/abs/2603.11890) | 2026 | IEEE RE 2026 |
| [Toward Linking Declined Proposals and Source Code: An Exploratory Study on the Go Repository](https://arxiv.org/abs/2602.09467) | 2026 | MSR 2026 |
| [DeepQuali: Initial results of a study on the use of large language models for assessing the quality of user stories](https://arxiv.org/abs/2602.08887) | 2026 | arXiv preprint |
| [TraceLLM: Leveraging Large Language Models with Prompt Engineering for Enhanced Requirements Traceability](https://arxiv.org/abs/2602.01253) | 2026 | Requirements Engineering |
| [SpecMap: Hierarchical LLM Agent for Datasheet-to-Code Traceability Link Recovery in Systems Engineering](https://arxiv.org/abs/2601.11688) | 2026 | arXiv preprint |
| [Foundational Analysis of Safety Engineering Requirements (SAFER)](https://arxiv.org/abs/2601.06335) | 2026 | IEEE Aerospace Conference 2026 |
| [Establishing Traceability Links between Release Notes &amp; Software Artifacts: Practitioners' Perspectives](https://arxiv.org/abs/2511.18187) | 2025 | CASCON 2025 |
| [Towards Autoformalization of LLM-generated Outputs for Requirement Verification](https://arxiv.org/abs/2511.11829) | 2025 | arXiv preprint |
| [Who's Who? LLM-assisted Software Traceability with Architecture Entity Recognition](https://arxiv.org/abs/2511.02434) | 2025 | TAAS |
| [LLM-Driven Cost-Effective Requirements Change Impact Analysis](https://arxiv.org/abs/2511.00262) | 2025 | TOSEM |
| [Characterizing Datasets for LLM-based Requirements Engineering: A Systematic Mapping Study](https://arxiv.org/abs/2510.18787) | 2025 | EASE |
| [Synergistic Enhancement of Requirement-to-Code Traceability: A Framework Combining Large Language Model based Data Augmentation and an Advanced Encoder](https://arxiv.org/abs/2509.20149) | 2025 | IST |
| [Large Language Models (LLMs) for Requirements Engineering (RE): A Systematic Literature Review](https://arxiv.org/abs/2509.11446) | 2025 | arXiv preprint |
| [UserTrace: User-Level Requirements Generation and Traceability Recovery from Software Project Repositories](https://arxiv.org/abs/2509.11238) | 2025 | arXiv preprint |
| [Natural Language-Programming Language Software Traceability Link Recovery Needs More than Textual Similarity](https://arxiv.org/abs/2509.05585) | 2025 | arXiv preprint |
| [LinkAnchor: An Autonomous LLM-Based Agent for Issue-to-Commit Link Recovery](https://arxiv.org/abs/2508.12232) | 2025 | FSE 2026 |
| [When Prompts Go Wrong: Evaluating Code Model Robustness to Ambiguous, Contradictory, and Incomplete Task Descriptions](https://arxiv.org/abs/2507.20439) | 2025 | ICSE 2026 Companion |
| [Back to the Basics: Rethinking Issue-Commit Linking with LLM-Assisted Retrieval](https://arxiv.org/abs/2507.09199) | 2025 | ICSE 2026 Companion |
| [Prompt Engineering for Requirements Engineering: A Literature Review and Roadmap](https://arxiv.org/abs/2507.07682) | 2025 | arXiv preprint |
| [Evaluating the Use of LLMs for Documentation to Code Traceability](https://arxiv.org/abs/2506.16440) | 2025 | TOSEM |
| [Automated Repair of Ambiguous Problem Descriptions for LLM-Based Code Generation](https://arxiv.org/abs/2505.07270) | 2025 | ASE 2025 |
| [TVR: Automotive System Requirement Traceability Validation and Recovery Through Retrieval-Augmented Generation](https://arxiv.org/abs/2504.15427) | 2025 | EMSE |
| [Inference-Time Intervention in Large Language Models for Reliable Requirement Verification](https://arxiv.org/abs/2503.14130) | 2025 | arXiv preprint |
| [Classifier or Prompt: A Case Study on Legal Requirements Traceability](https://arxiv.org/abs/2502.04916) | 2025 | EMSE |
| [MPLinker: Multi-template Prompt-tuning with Adversarial Training for Issue-commit Link Recovery](https://arxiv.org/abs/2501.19026) | 2025 | JSS |
| [On the Impact of Requirements Smells in Prompts: The Case of Automated Traceability](https://arxiv.org/abs/2501.04810) | 2025 | ICSE 2025 NIER |
| [Leveraging Graph-RAG and Prompt Engineering to Enhance LLM-Based Automated Requirement Traceability and Compliance Checks](https://arxiv.org/abs/2412.08593) | 2024 | arXiv preprint |
| [Exploring LLMs for Verifying Technical System Specifications Against Requirements](https://arxiv.org/abs/2411.11582) | 2024 | IEEE ONCON 2024 |
| [Towards AI-Native Software Engineering (SE 3.0): A Vision and a Challenge Roadmap](https://arxiv.org/abs/2410.06107) | 2024 | arXiv preprint |
| [Generative AI for Requirements Engineering: A Systematic Literature Review](https://arxiv.org/abs/2409.06741) | 2024 | arXiv preprint |
| [Leveraging LLMs for the Quality Assurance of Software Requirements](https://arxiv.org/abs/2408.10886) | 2024 | IEEE RE 2024 RE@Next! |
| [Natural Language Requirements Testability Measurement Based on Requirement Smells](https://arxiv.org/abs/2403.17479) | 2024 | Neural Computing and Applications |
| [LLM-based agents for automating the enhancement of user story quality: An early report](https://arxiv.org/abs/2403.09442) | 2024 | arXiv preprint |
| [GuardRails: Automated Suggestions for Clarifying Ambiguous Purpose Statements](https://arxiv.org/abs/2312.08189) | 2023 | ACM India Compute Conference 2023 |
| [ClarifyGPT: Empowering LLM-based Code Generation with Intention Clarification](https://arxiv.org/abs/2310.10996) | 2023 | FSE 2024 |
| [Exploring the ChatGPT Approach for Bidirectional Traceability Problem between Design Models and Code](https://arxiv.org/abs/2309.14992) | 2023 | arXiv preprint |
| [EALink: An Efficient and Accurate Pre-trained Framework for Issue-Commit Link Recovery](https://arxiv.org/abs/2308.10759) | 2023 | ASE 2023 |
| [Improving Requirements Completeness: Automated Assistance through Large Language Models](https://arxiv.org/abs/2308.03784) | 2023 | Requirements Engineering |
| [Prompts Matter: Insights and Strategies for Prompt Engineering in Automated Software Traceability](https://arxiv.org/abs/2308.00229) | 2023 | RE 2023 Workshop |
| [ChatGPT as a tool for User Story Quality Evaluation: Trustworthy Out of the Box?](https://arxiv.org/abs/2306.12132) | 2023 | XP 2023 Workshop: AI-Assisted Agile Software Development |
| [Understanding the Challenges of Deploying Live-Traceability Solutions](https://arxiv.org/abs/2306.10972) | 2023 | arXiv preprint |

### Design care

Checking design artifacts against the specification and keeping the architectural baseline: interface contracts and architecture rules, consistency between specification, design and code, and contract-based interface testing. Design generation itself does not count.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Spec Decay in OpenSpec: An Empirical Study of Spec-Code Contradictions](https://arxiv.org/abs/2612.40537) | 2026 | arXiv preprint |
| [One Session or Many? Comparing How LLM Agents Search Code for Specification Violations](https://arxiv.org/abs/2612.37939) | 2026 | arXiv preprint |
| [ARBB: A Tool for Agentic Black-Box Testing of REST APIs with Metamorphic Oracles](https://arxiv.org/abs/2612.35107) | 2026 | ICSE 2027 Tool Competition: Rest League |
| [Same Code, Different Behavior: A Controlled Mutation Study of Code--Documentation Inconsistency in Coding Agents](https://arxiv.org/abs/2612.33345) | 2026 | arXiv preprint |
| [Preserving Developer Intent in AI-Assisted Software Engineering: A Vision and a Research Roadmap](https://arxiv.org/abs/2612.14807) | 2026 | arXiv preprint |
| [OASIS: Static and Dynamic OpenAPI Specification Inference](https://arxiv.org/abs/2611.36386) | 2026 | arXiv preprint |
| [The Elephant-Goldfish Model for software design review: what a fresh reviewer can see](https://arxiv.org/abs/2611.32668) | 2026 | arXiv preprint |
| [Does the Agent's Map Match the Territory? Architectural Claims in AI Agent Context Files and Their Fit with the Code](https://arxiv.org/abs/2611.29916) | 2026 | arXiv preprint |
| [A Gated Spec-Driven Workflow: An Audit-Trail Study of Coding-Agent Work](https://arxiv.org/abs/2611.05094) | 2026 | arXiv preprint |
| [RESTberus: Trace-Aware Benchmarking of Automated REST API Testing Tools Across Microservice Dependencies](https://arxiv.org/abs/2611.04769) | 2026 | arXiv preprint |
| [Precedent or Intent? What Coding Agents Follow When Evolving Existing Code](https://arxiv.org/abs/2610.38244) | 2026 | arXiv preprint |
| [Are LLM-Generated Formal Specifications Faithful to Their Requirements? A Study on Bimodal Formal Specification Generation](https://arxiv.org/abs/2610.32053) | 2026 | arXiv preprint |
| [Validating Autoformalized Specifications via Contrapuntal Languages](https://arxiv.org/abs/2610.30059) | 2026 | arXiv preprint |
| [Benchmarking and Enhancing Design-Aware Code Review in the Linux Kernel](https://arxiv.org/abs/2610.21925) | 2026 | arXiv preprint |
| [RESTCov: A Tool for Structural Coverage Analysis of REST APIs](https://arxiv.org/abs/2608.28114) | 2026 | arXiv preprint |
| [UML Class Diagram Evaluation and Repair Strategies based on LLMs](https://arxiv.org/abs/2608.28800) | 2026 | arXiv preprint |
| [Spec-Driven Development as Prescribed and as Practiced](https://arxiv.org/abs/2608.25202) | 2026 | arXiv preprint |
| [DualMine: Static-Dynamic REST API Constraint Discovery with Dual Validation](https://arxiv.org/abs/2609.27806) | 2026 | arXiv preprint |
| [REST API Testing with Verified LLM-Inferred Dependencies and Response-Driven Refinement](https://arxiv.org/abs/2608.17546) | 2026 | arXiv preprint |
| [Breaking Models to Test the Judge: A Mutation Testing Approach for Semantic Evaluators of Domain Class Diagrams](https://arxiv.org/abs/2608.14315) | 2026 | MODELS 2026 |
| [Can Formal Specifications Be Synthesized from Tests Alone?](https://arxiv.org/abs/2608.13240) | 2026 | ASE 2026 |
| [Stateful Multi-Agent LLMs for Cross-View Interface Alignment in Automotive Model-Based Systems Engineering](https://arxiv.org/abs/2608.08038) | 2026 | arXiv preprint |
| [We Must Have Missed This Comment: Detecting and Repairing Stale Function References in Linux Kernel Comments](https://arxiv.org/abs/2608.03734) | 2026 | ASE 2026 |
| [Formal Modeling in Software Engineering with LLMs: A Systematic Literature Review](https://arxiv.org/abs/2611.18577) | 2026 | arXiv preprint |
| [RESTOR: Automated Test Oracle Generation for RESTful APIs via Reinforcement Learning](https://arxiv.org/abs/2607.23963) | 2026 | ISSTA 2026 |
| [TraceDev: A Traceability-Driven Multi-agent Framework for Requirement-to-Code Development](https://arxiv.org/abs/2607.18886) | 2026 | ISSTA 2026 |
| [LM2Alloy: Investigating LLM-Generated Formal Specifications for Automated Test Derivation in Production Software](https://arxiv.org/abs/2607.18555) | 2026 | arXiv preprint |
| [Faithful Autoformalization of Natural Language Assertions](https://arxiv.org/abs/2607.13303) | 2026 | arXiv preprint |
| [Fault Injection in OpenAPI Specifications for Evaluating Black-Box Testing Effectiveness](https://arxiv.org/abs/2607.12101) | 2026 | ISSRE 2026 |
| [Citation Discipline in Spec-Driven Development: A Cross-Model Empirical Study of Output Determinism and Automated Hallucination Detection in LLM-Generated Code](https://arxiv.org/abs/2606.30689) | 2026 | arXiv preprint |
| [Are LLMs Ready for Anti-Pattern Detection in Microservice Architectures?](https://arxiv.org/abs/2606.26927) | 2026 | ICSME 2026 |
| [The Spec Growth Engine: Spec-Anchored, Code-Coupled, Drift-Enforced Architecture for AI-Assisted Software Development](https://arxiv.org/abs/2606.27045) | 2026 | arXiv preprint |
| [Natural Language-Focused Software Engineering via Code-Documentation Equivalence](https://arxiv.org/abs/2606.22247) | 2026 | PACMSE |
| [MASTOR: A Multi-Agent Approach to Semantic Test Oracle Generation for RESTful APIs](https://arxiv.org/abs/2606.10465) | 2026 | arXiv preprint |
| [Code-QA-Bench: Separating Code Reasoning from Documentation Memorization in Repository-Level QA](https://arxiv.org/abs/2605.29277) | 2026 | arXiv preprint |
| [Multi-Agent LLM-based Metamorphic Testing for REST APIs](https://arxiv.org/abs/2605.28321) | 2026 | COMPSAC 2026 |
| [Making OpenAPI Documentation Agent-Ready: Detecting Documentation and REST Smells with a Multi-Agent LLM System](https://arxiv.org/abs/2605.14312) | 2026 | EASE 2026 |
| [Hybrid Mechanical and Agentic Specification Inference](https://arxiv.org/abs/2605.10005) | 2026 | arXiv preprint |
| [CASCADE: Detecting Inconsistencies between Code and Documentation with Automatic Test Generation](https://arxiv.org/abs/2604.19400) | 2026 | FSE 2026 |
| [Project Prometheus: Bridging the Intent Gap in Agentic Program Repair via Reverse-Engineered Executable Specifications](https://arxiv.org/abs/2604.17464) | 2026 | Computers, Materials &amp; Continua 2027 |
| [Improving Dynamic Specification Inference with LLM-Generated Counterexamples](https://arxiv.org/abs/2604.10761) | 2026 | ICST 2026 |
| [Log-based, Business-aware REST API Testing](https://arxiv.org/abs/2604.08007) | 2026 | arXiv preprint |
| [Assessing REST API Test Generation Strategies with Log Coverage](https://arxiv.org/abs/2604.07073) | 2026 | EASE 2026 |
| [APITestGenie: Generating Web API Tests from Requirements and API Specifications with LLMs](https://arxiv.org/abs/2604.02039) | 2026 | AST 2026 |
| [The Specification Gap: Coordination Failure Under Partial Knowledge in Code Agents](https://arxiv.org/abs/2603.24284) | 2026 | arXiv preprint |
| [VibeContract: The Missing Quality Assurance Piece in Vibe Coding](https://arxiv.org/abs/2603.15691) | 2026 | arXiv preprint |
| [Does My README File Need To Be Updated? Exploring LLM-Based README Maintenance](https://arxiv.org/abs/2603.00489) | 2026 | arXiv preprint |
| [Evaluating Large Language Models for Detecting Architectural Decision Violations](https://arxiv.org/abs/2602.07609) | 2026 | ICSA 2026 |
| [Large Language Models in Software Documentation and Modeling: A Literature Review and Findings](https://arxiv.org/abs/2602.04938) | 2026 | IEEE SAMI 2026 |
| [Prompt-Based REST API Test Amplification in Industry: An Experience Report](https://arxiv.org/abs/2601.17903) | 2026 | arXiv preprint |
| [OOPS: Automated generation of REST API specification via LLMs](https://arxiv.org/abs/2601.12735) | 2026 | JSS |
| [Larger Is Not Always Better: Leveraging Structured Code Diffs for Comment Inconsistency Detection](https://arxiv.org/abs/2512.19883) | 2025 | SANER 2026 Short Papers and Posters |
| [RESTifAI: LLM-Based Workflow for Reusable REST API Testing](https://arxiv.org/abs/2512.08706) | 2025 | ICSE 2026 Companion |
| [Quantitative Analysis of Technical Debt and Pattern Violation in Large Language Model Architectures](https://arxiv.org/abs/2512.04273) | 2025 | arXiv preprint |
| [Generating REST API Tests With Descriptive Names](https://arxiv.org/abs/2512.01690) | 2025 | arXiv preprint |
| [CodeFuse-CommitEval: Towards Benchmarking LLM's Power on Commit Message and Code Change Inconsistency Detection](https://arxiv.org/abs/2511.19875) | 2025 | arXiv preprint |
| [MASTEST: A LLM-Based Multi-Agent System For Testing RESTful APIs](https://arxiv.org/abs/2511.18038) | 2025 | IEEE AITest 2026 |
| [Validating API Design Requirements for Interoperability: A Static Analysis Approach Using OpenAPI](https://arxiv.org/abs/2511.17836) | 2025 | PoEM 2025 Tool Forum |
| [Agentic LLMs for REST API Test Amplification: A Comparative Study Across Cloud Applications](https://arxiv.org/abs/2510.27417) | 2025 | arXiv preprint |
| [DocPrism: Multi-lingual Detection of Incorrectness Inconsistencies between Code and Documentation](https://arxiv.org/abs/2511.00215) | 2025 | ISSTA 2026 |
| [R2ComSync: Improving Code-Comment Synchronization with In-Context Learning and Reranking](https://arxiv.org/abs/2510.21106) | 2025 | EMSE |
| [PrediQL: Automated Testing of GraphQL APIs with LLMs](https://arxiv.org/abs/2510.10407) | 2025 | arXiv preprint |
| [Development of Automated Software Design Document Review Methods Using Large Language Models](https://arxiv.org/abs/2509.09975) | 2025 | SANER 2025 |
| [Combining TSL and LLM to Automate REST API Testing: A Comparative Study](https://arxiv.org/abs/2509.05540) | 2025 | SBES 2025 |
| [OASBuilder: Generating OpenAPI Specifications from Online API Documentation with Large Language Models](https://arxiv.org/abs/2507.05316) | 2025 | arXiv preprint |
| [CCISolver: End-to-End Detection and Repair of Method-Level Code-Comment Inconsistency](https://arxiv.org/abs/2506.20558) | 2025 | TSE |
| [A Short Survey on Formalising Software Requirements using Large Language Models](https://arxiv.org/abs/2506.11874) | 2025 | arXiv preprint |
| [Software Architecture Meets LLMs: A Systematic Literature Review](https://arxiv.org/abs/2505.16697) | 2025 | arXiv preprint |
| [Validating Network Protocol Parsers with Traceable RFC Document Interpretation](https://arxiv.org/abs/2504.18050) | 2025 | PACMSE |
| [RBCTest: Leveraging LLMs to Mine and Verify Oracles of API Response Bodies for RESTful API Testing](https://arxiv.org/abs/2504.17287) | 2025 | ICSE 2026 Companion |
| [LRASGen: LLM-based RESTful API Specification Generation](https://arxiv.org/abs/2504.16833) | 2025 | TOSEM |
| [GraphQLer: Enhancing GraphQL Security with Context-Aware API Testing](https://arxiv.org/abs/2504.13358) | 2025 | ASE 2026 |
| [Test Amplification for REST APIs via Single and Multi-Agent LLM Systems](https://arxiv.org/abs/2504.08113) | 2025 | arXiv preprint |
| [MioHint: LLM-assisted Mutation for Whitebox API Testing](https://arxiv.org/abs/2504.05738) | 2025 | ICSE 2026 Companion |
| [Extracting Formal Specifications from Documents Using LLMs for Automated Testing](https://arxiv.org/abs/2504.01294) | 2025 | arXiv preprint |
| [Neurosymbolic Architectural Reasoning: Towards Formal Analysis through Neural Software Architecture Inference](https://arxiv.org/abs/2503.16262) | 2025 | arXiv preprint |
| [Test Amplification for REST APIs Using "Out-of-the-box" Large Language Models](https://arxiv.org/abs/2503.10306) | 2025 | IEEE Software |
| [What is Formal Verification without Specifications? A Survey on mining LTL Specifications](https://arxiv.org/abs/2501.16274) | 2025 | arXiv preprint |
| [AutoRestTest: A Tool for Automated REST API Testing Using LLMs and MARL](https://arxiv.org/abs/2501.08600) | 2025 | ICSE 2025 Companion |
| [LlamaRestTest: Effective REST API Testing with Small Language Models](https://arxiv.org/abs/2501.08598) | 2025 | FSE 2025 |
| [Generating executable oracles to check conformance of client code to requirements of JDK Javadocs using LLMs](https://arxiv.org/abs/2411.01789) | 2024 | arXiv preprint |
| [Investigating the Impact of Code Comment Inconsistency on Bug Introducing](https://arxiv.org/abs/2409.10781) | 2024 | arXiv preprint |
| [SpecRover: Code Intent Extraction via LLMs](https://arxiv.org/abs/2408.02232) | 2024 | ICSE 2025 Companion |
| [KAT: Dependency-aware Automated API Testing with Large Language Models](https://arxiv.org/abs/2407.10227) | 2024 | ICST 2024 |
| [Identifying Inaccurate Descriptions in LLM-generated Code Comments via Test Execution](https://arxiv.org/abs/2406.14836) | 2024 | arXiv preprint |
| [Automating REST API Postman Test Cases Using LLM](https://arxiv.org/abs/2404.10678) | 2024 | arXiv preprint |
| [You Can REST Now: Automated REST API Documentation and Testing via LLM-Assisted Request Mutations](https://arxiv.org/abs/2402.05102) | 2024 | arXiv preprint |
| [Leveraging Large Language Models to Improve REST API Testing](https://arxiv.org/abs/2312.00894) | 2023 | ICSE 2024 NIER |
| [Exploring the ChatGPT Approach for Bidirectional Traceability Problem between Design Models and Code](https://arxiv.org/abs/2309.14992) | 2023 | arXiv preprint |
| [Towards Automated Identification of Violation Symptoms of Architecture Erosion](https://arxiv.org/abs/2306.08616) | 2023 | arXiv preprint |
| [DocChecker: Bootstrapping Code Large Language Model for Detecting and Resolving Code-Comment Inconsistencies](https://arxiv.org/abs/2306.06347) | 2023 | EACL 2024 Demonstrations |
| [Requirement Formalisation using Natural Language Processing and Machine Learning: A Systematic Review](https://arxiv.org/abs/2303.13365) | 2023 | arXiv preprint |
| [Code Comment Inconsistency Detection with BERT and Longformer](https://arxiv.org/abs/2207.14444) | 2022 | arXiv preprint |

### Feature care

Verifying that a feature behaves as specified and that its tests really test it: test case quality review, functional, integration and end-to-end testing, and compatibility or performance checks at the feature level. Function-level unit tests belong to Code care.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [The Reliability of Test-Execution Feedback from LLM-Generated Tests in Code Refinement](https://arxiv.org/abs/2612.33596) | 2026 | arXiv preprint |
| [Healed, but on What? An Empirical Study of Self-Healing Web Locators Across Released Versions of Twenty-One Applications](https://arxiv.org/abs/2612.29633) | 2026 | arXiv preprint |
| [Scaling Commonsense Test Oracles: Automatically Mining Testing Commonsense from Mobile App Bug Reports](https://arxiv.org/abs/2612.25981) | 2026 | arXiv preprint |
| [SWE-sweep-GUI: Long-Horizon GUI Software Testing for Coding Agents](https://arxiv.org/abs/2612.23840) | 2026 | arXiv preprint |
| [Do AI-Generated Tests Verify Anything?](https://arxiv.org/abs/2612.22284) | 2026 | arXiv preprint |
| [Requirements as Oracle: Agentic Exploration over Simulated Software for Acceptance Test Generation](https://arxiv.org/abs/2612.22161) | 2026 | SANER 2027 |
| [Standing on the Shoulders of Giants: Bug-Aware Automated GUI Testing via Retrieval Augmentation](https://arxiv.org/abs/2612.04126) | 2026 | FSE 2025 |
| [Beyond Static GUI Agent: Evolving LLM-based GUI Testing via Dynamic Memory](https://arxiv.org/abs/2611.41444) | 2026 | ASE 2025 |
| [From Suspicious Signals to Crashes: Guiding Bug-Driven GUI Testing via Code-Inspired Tracing](https://arxiv.org/abs/2611.41393) | 2026 | FSE 2026 |
| [AMoRE: An agentic framework for end-to-end metamorphic testing of web applications](https://arxiv.org/abs/2611.37418) | 2026 | arXiv preprint |
| [An Agent-Based Approach for Automating Behavior-Driven Development](https://arxiv.org/abs/2611.38338) | 2026 | arXiv preprint |
| [Specializing LLM Agents for Natural Language GUI Test Execution](https://arxiv.org/abs/2611.35800) | 2026 | arXiv preprint |
| [Can Coding Agents Write and Transpile Unit Tests](https://arxiv.org/abs/2611.21797) | 2026 | arXiv preprint |
| [Can LLM Agents Learn to Test? Maintaining Scoped Experience as Testing Evidence for Mobile GUI Testing](https://arxiv.org/abs/2611.05873) | 2026 | arXiv preprint |
| [Testing with Coding Agents: A Large-Scale Comparison of Agent-Supported and Human-Authored Pull Requests](https://arxiv.org/abs/2610.35297) | 2026 | arXiv preprint |
| [Beyond Coverage and Mutation: A Blind-Spot Analysis of LLM-Generated Unit Tests](https://arxiv.org/abs/2610.32548) | 2026 | arXiv preprint |
| [WaitLens: Temporal VLM-Based Adaptive Waiting for Industrial GUI Testing Agents](https://arxiv.org/abs/2610.32482) | 2026 | arXiv preprint |
| [Step-Aligned Script Generation with Verification and Recovery for Web Automation Testing](https://arxiv.org/abs/2610.25601) | 2026 | arXiv preprint |
| [Executable but Unfaithful: Mock Object, Stub, and Assertion Generation by LLMs and Coding Agents](https://arxiv.org/abs/2610.14629) | 2026 | arXiv preprint |
| [On the Risks of using LLM-Generated Tests for Regression Testing](https://arxiv.org/abs/2610.11835) | 2026 | arXiv preprint |
| [SWEeper-Bench: Can Agents Discover Bugs in Interactive Software?](https://arxiv.org/abs/2610.14096) | 2026 | arXiv preprint |
| [Merged, Not Measured: An Empirical Study of Performance Issues Fixed by Coding Agents](https://arxiv.org/abs/2609.37985) | 2026 | arXiv preprint |
| [StatePortal: Agentic Checkpoint Synthesis for Testing Deep States in Interactive Software](https://arxiv.org/abs/2611.23257) | 2026 | ICLR 2027 |
| [Evaluating the effectiveness of class-level LLM-generated test suites in Python](https://arxiv.org/abs/2609.24341) | 2026 | arXiv preprint |
| [GraphDroid: Asynchronous LLM-Based Mobile App GUI Testing via History-Aware Exploration and Hybrid Intent Fulfillment](https://arxiv.org/abs/2609.10031) | 2026 | ASE 2026 |
| [How effective are traditional test criteria at detecting bugs in large language models generated code?](https://arxiv.org/abs/2609.09315) | 2026 | arXiv preprint |
| [VibeCheck: Assessing the Quality of LLM-Generated Unit Tests: A Multi-agent Empirical Study across Heterogeneous Repositories](https://arxiv.org/abs/2609.05978) | 2026 | ASE 2026 Workshop: POVC |
| [Framework and Benchmark for Code-Driven Agentic Testing in Web Development](https://arxiv.org/abs/2609.00081) | 2026 | EMNLP 2026 |
| [Auditing and Decomposing Feedback-Driven Evolution in LLM Test Generation under the Oracle Problem](https://arxiv.org/abs/2608.19626) | 2026 | arXiv preprint |
| [Code Health in LLM-Based Test Generation: Effectiveness and Token Efficiency](https://arxiv.org/abs/2608.18645) | 2026 | SCAM 2026 |
| [HxAgent: Iterative Agent Planning for End-to-End Web Application Testing](https://arxiv.org/abs/2608.15491) | 2026 | arXiv preprint |
| [The Quality of Claude AI-authored Python Tests Is Not Weaker Than Human-authored Tests](https://arxiv.org/abs/2608.15188) | 2026 | arXiv preprint |
| [Requirements-Augmented Generation for Trustworthy Acceptance Testing of LLM-Based Software](https://arxiv.org/abs/2608.12970) | 2026 | ASE 2026 |
| [Documentation vs. Code Patterns: What Drives LLM-Based Exception Oracle Generation?](https://arxiv.org/abs/2608.00884) | 2026 | ASE 2026 |
| [DragonCrawl: A Generative, Intent-Based Framework for Scalable Mobile End-to-End Testing](https://arxiv.org/abs/2607.28750) | 2026 | ASE 2026 |
| [RESTOR: Automated Test Oracle Generation for RESTful APIs via Reinforcement Learning](https://arxiv.org/abs/2607.23963) | 2026 | ISSTA 2026 |
| [Do Coverage and Mutation Scores of LLM-Generated Test Suites Correlate with Their Effectiveness? (Replicability Study)](https://arxiv.org/abs/2607.22880) | 2026 | ISSTA 2026 |
| [Evaluating and Mitigating the Misguidance Effect of Buggy Code in LLM-Generated Unit Tests](https://arxiv.org/abs/2607.22883) | 2026 | ISSTA 2026 |
| [Bridging Behavior and Implementation: Automated Java Glue Code Generation for Behavior-Driven Development](https://arxiv.org/abs/2607.19703) | 2026 | arXiv preprint |
| [(Over)Reliance on Test Agents in AI-Assisted Software Testing](https://arxiv.org/abs/2607.17927) | 2026 | ORCAS 2026 |
| [Test Coverage Analysis of Agentic Pull Requests](https://arxiv.org/abs/2607.18057) | 2026 | ICSME 2026 |
| [An Empirical Study for Android-to-OpenHarmony GUI Test Migration](https://arxiv.org/abs/2607.11245) | 2026 | arXiv preprint |
| [Beyond Test Presence: Assessing the Quality and Robustness of Agent-Generated Tests in Open-Source Projects](https://arxiv.org/abs/2607.12068) | 2026 | COMPSAC 2026 |
| [Towards Comprehensive Mobile Application Testing for User-centric Feature Coverage via Simulating Real-World Users with Personas](https://arxiv.org/abs/2611.06922) | 2026 | arXiv preprint |
| [Programmers Are Poor and Overconfident Judges of LLM-Generated Assertions](https://arxiv.org/abs/2607.08885) | 2026 | arXiv preprint |
| [Rethinking Code Performance Benchmarks for LLMs](https://arxiv.org/abs/2607.07619) | 2026 | arXiv preprint |
| [Specification Grounding Drives Test Effectiveness for LLM Code](https://arxiv.org/abs/2607.06636) | 2026 | arXiv preprint |
| [LLM-Based Test Oracles: Source-of-Authority Taxonomy -- A Systematic Literature Review](https://arxiv.org/abs/2607.05031) | 2026 | IEEE Access |
| [On the risk of coding before testing: An empirical study on LLM-based test generation workflow](https://arxiv.org/abs/2607.05139) | 2026 | arXiv preprint |
| [LLM-Assisted Model-Based GUI Testing for Vue.js Web Applications](https://arxiv.org/abs/2606.27665) | 2026 | arXiv preprint |
| [WebCQ: Cooperative Multi-Agent Deep Reinforcement Learning for Scalable Web GUI Testing](https://arxiv.org/abs/2606.22502) | 2026 | ASE 2026 |
| [All Smoke, No Alarm: Oracle Signals in Agent-Authored Test Code](https://arxiv.org/abs/2606.18168) | 2026 | AITest 2026 |
| [Understanding Automated Web GUI Testing: An Empirical Study Across Exploration Strategies and State Abstractions](https://arxiv.org/abs/2606.16650) | 2026 | arXiv preprint |
| [An Empirical Study of Gemini 3 for Detecting Natural Language Test Smells in Manual Test Cases](https://arxiv.org/abs/2606.13804) | 2026 | JSERD 2026 |
| [MASTOR: A Multi-Agent Approach to Semantic Test Oracle Generation for RESTful APIs](https://arxiv.org/abs/2606.10465) | 2026 | arXiv preprint |
| [LLM vs. Human Unit Tests: Fault Detection on Real Python Bugs](https://arxiv.org/abs/2606.08588) | 2026 | arXiv preprint |
| [AI-Driven Test Case Generation from Natural Language Requirements: A Survey of Techniques and Research Gaps](https://arxiv.org/abs/2606.06563) | 2026 | arXiv preprint |
| [GUITestScape: Towards Open-set Evaluation on Exploratory GUI Testing](https://arxiv.org/abs/2605.29532) | 2026 | arXiv preprint |
| [ReproBreak: A Dataset of Reproducible Web Locator Breaks](https://arxiv.org/abs/2605.12158) | 2026 | ASE 2026 |
| [Practical Limits of Autonomous Test Repair: A Multi-Agent Case Study with LLM-Driven Discovery and Self-Correction](https://arxiv.org/abs/2605.01471) | 2026 | arXiv preprint |
| [Improving LLM-Driven Test Generation by Learning from Mocking Information](https://arxiv.org/abs/2604.19315) | 2026 | ICST 2026 Workshop: AIST |
| [WebMAC: A Multi-Agent Collaborative Framework for Scenario Testing of Web Systems](https://arxiv.org/abs/2604.13559) | 2026 | arXiv preprint |
| [LLM-Based Automated Diagnosis Of Integration Test Failures At Google](https://arxiv.org/abs/2604.12108) | 2026 | ICSE 2026 SEIP |
| [Improving Random Testing via LLM-powered UI Tarpit Escaping for Mobile Apps](https://arxiv.org/abs/2604.06763) | 2026 | arXiv preprint |
| [Automated Functional Testing for Malleable Mobile Application Driven from User Intent](https://arxiv.org/abs/2604.02079) | 2026 | arXiv preprint |
| [Risk-Aware Batch Testing for Performance Regression Detection](https://arxiv.org/abs/2604.00222) | 2026 | arXiv preprint |
| [WebTestBench: Evaluating Computer-Use Agents towards End-to-End Automated Web Testing](https://arxiv.org/abs/2603.25226) | 2026 | arXiv preprint |
| [Towards Automated Crowdsourced Testing via Personified-LLM](https://arxiv.org/abs/2603.24160) | 2026 | FSE 2026 |
| [Evaluating LLM-Based Test Generation Under Atomic Code Changes](https://arxiv.org/abs/2603.23443) | 2026 | SANER 2027 |
| [Beyond LLM-based test automation: A Zero-Cost Self-Healing Approach Using DOM Accessibility Tree Extraction](https://arxiv.org/abs/2603.20358) | 2026 | arXiv preprint |
| [Testing with AI Agents: An Empirical Study of Test Generation Frequency, Quality, and Coverage](https://arxiv.org/abs/2603.13724) | 2026 | MSR 2026 |
| [Behaviour Driven Development Scenario Generation with Large Language Models](https://arxiv.org/abs/2603.04729) | 2026 | arXiv preprint |
| [RippleGUItester: Change-Aware Exploratory Testing](https://arxiv.org/abs/2603.03121) | 2026 | PACMSE |
| [LogiDroid: Individual Functional Test Generation via Business Logic Extraction and Adaptation](https://arxiv.org/abs/2602.24108) | 2026 | TOSEM |
| [Towards Automated Page Object Generation for Web Testing using Large Language Models](https://arxiv.org/abs/2602.19294) | 2026 | ICST 2026 |
| [FuncDroid: Towards Inter-Functional Flows for Comprehensive Mobile App GUI Testing](https://arxiv.org/abs/2602.12834) | 2026 | PACMSE |
| [WebTestPilot: Agentic End-to-End Web Testing against Natural Language Specification by Inferring Oracles with Symbolized GUI Elements](https://arxiv.org/abs/2602.11724) | 2026 | FSE 2026 |
| [Rethinking the Value of Agent-Generated Tests for LLM-Based Software Engineering Agents](https://arxiv.org/abs/2602.07900) | 2026 | arXiv preprint |
| [Scaling Mobile Chaos Testing with AI-Driven Test Execution](https://arxiv.org/abs/2602.06223) | 2026 | ICSE 2026 SEIP |
| [Are Coding Agents Generating Over-Mocked Tests? An Empirical Study](https://arxiv.org/abs/2602.00409) | 2026 | MSR 2026 |
| [Human-Agent versus Human Pull Requests: A Testing-Focused Characterization and Comparison](https://arxiv.org/abs/2601.21194) | 2026 | MSR 2026 |
| [RM -RF: Reward Model for Run-Free Unit Test Evaluation](https://arxiv.org/abs/2601.13097) | 2026 | SANER 2026 |
| [On the Flakiness of LLM-Generated Tests for Industrial and Open-Source Database Management Systems](https://arxiv.org/abs/2601.08998) | 2026 | ICSE 2026 SEIP |
| [Understanding LLM-Driven Test Oracle Generation](https://arxiv.org/abs/2601.05542) | 2026 | AIware 2025 |
| [GUITester: Enabling GUI Agents for Exploratory Defect Discovery](https://arxiv.org/abs/2601.04500) | 2026 | ACL 2026 Findings |
| [Multi-Agent LLM Committees for Autonomous Software Beta Testing](https://arxiv.org/abs/2512.21352) | 2025 | arXiv preprint |
| [XBIDetective: Leveraging Vision Language Models for Identifying Cross-Browser Visual Inconsistencies](https://arxiv.org/abs/2512.15804) | 2025 | ICSE 2026 SEIP |
| [Generating REST API Tests With Descriptive Names](https://arxiv.org/abs/2512.01690) | 2025 | arXiv preprint |
| [LLM-as-a-Judge for Scalable Test Coverage Evaluation: Accuracy, Operational Reliability, and Cost](https://arxiv.org/abs/2512.01232) | 2025 | AAAI 2026 Workshop: Next Gen Code Development |
| [Autonomous QA Agent: A Retrieval-Augmented Framework for Reliable Selenium Script Generation](https://arxiv.org/abs/2601.06034) | 2025 | arXiv preprint |
| [Large Language Models for Unit Test Generation: Achievements, Challenges, and Opportunities](https://arxiv.org/abs/2511.21382) | 2025 | arXiv preprint |
| [LLMs for Automated Unit Test Generation and Assessment in Java: The AgoneTest Framework](https://arxiv.org/abs/2511.20403) | 2025 | ASE 2025 |
| [Detecting Performance-Relevant Changes in Configurable Software Systems](https://arxiv.org/abs/2511.17271) | 2025 | arXiv preprint |
| [Investigating Test Overfitting on SWE-bench](https://arxiv.org/abs/2511.16858) | 2025 | FSE 2026 |
| [Understanding the Characteristics of LLM-Generated Property-Based Tests in Exploring Edge Cases](https://arxiv.org/abs/2510.25297) | 2025 | AIware 2025 |
| [Streamlining Acceptance Test Generation for Mobile Applications Through Large Language Models: An Industrial Case Study](https://arxiv.org/abs/2510.18861) | 2025 | ASE 2025 |
| [Automated Discovery of Test Oracles for Database Management Systems Using LLMs](https://arxiv.org/abs/2510.06663) | 2025 | PACMMOD 2026 |
| [GenIA-E2ETest: A Generative AI-Based Approach for End-to-End Test Automation](https://arxiv.org/abs/2510.01024) | 2025 | SBES 2025 |
| [Large Language Models for Software Testing: A Research Roadmap](https://arxiv.org/abs/2509.25043) | 2025 | arXiv preprint |
| [On the Soundness and Consistency of LLM Agents for Executing Test Cases Written in Natural Language](https://arxiv.org/abs/2509.19136) | 2025 | ENASE 2026 |
| [AI Agents for Web Testing: A Case Study in the Wild](https://arxiv.org/abs/2509.05197) | 2025 | arXiv preprint |
| [Client--Library Compatibility Testing with API Interaction Snapshots](https://arxiv.org/abs/2507.20814) | 2025 | ICSME 2025 |
| [LLMShot: Reducing snapshot testing maintenance via LLMs](https://arxiv.org/abs/2507.10062) | 2025 | ICSME 2025 |
| [Breaking Single-Tester Limits: Multi-Agent LLMs for Multi-User Feature Testing](https://arxiv.org/abs/2506.17539) | 2025 | ICSE 2026 Companion |
| [Toward Autonomous UI Exploration: The UIExplorer Benchmark](https://arxiv.org/abs/2506.17779) | 2025 | arXiv preprint |
| [Quality Assessment of Python Tests Generated by Large Language Models](https://arxiv.org/abs/2506.14297) | 2025 | EASE 2025 |
| [Evaluating LLMs Effectiveness in Detecting and Correcting Test Smells: An Empirical Study](https://arxiv.org/abs/2506.07594) | 2025 | arXiv preprint |
| [Beyond Surface Similarity: Evaluating LLM-Based Test Refactorings with Structural and Semantic Awareness](https://arxiv.org/abs/2506.06767) | 2025 | arXiv preprint |
| [Scenario-Guided LLM-based Mobile App GUI Testing](https://arxiv.org/abs/2506.05079) | 2025 | TOSEM |
| [VISCA: Inferring Component Abstractions for Automated End-to-End Testing](https://arxiv.org/abs/2506.04161) | 2025 | arXiv preprint |
| [Automated Web Application Testing: End-to-End Test Case Generation with Large Language Models and Screen Transition Graphs](https://arxiv.org/abs/2506.02529) | 2025 | JSAI 2025 |
| [ResTest: Targeted Coverage of Residual Not-Covered Code Using Large Language Models for Web GUI Testing](https://arxiv.org/abs/2506.00520) | 2025 | arXiv preprint |
| [Automated Testing of the GUI of a Real-Life Engineering Software using Large Language Models](https://arxiv.org/abs/2505.17839) | 2025 | ICST 2025 Workshop: A-Test |
| [LLM-Explorer: Towards Efficient and Affordable LLM-based Exploration for Mobile Apps](https://arxiv.org/abs/2505.10593) | 2025 | MobiCom 2025 |
| [LELANTE: LEveraging LLM for Automated ANdroid TEsting](https://arxiv.org/abs/2504.20896) | 2025 | EASE 2025 |
| [Deep Reinforcement Learning for Automated Web GUI Testing](https://arxiv.org/abs/2504.19237) | 2025 | arXiv preprint |
| [RBCTest: Leveraging LLMs to Mine and Verify Oracles of API Response Bodies for RESTful API Testing](https://arxiv.org/abs/2504.17287) | 2025 | ICSE 2026 Companion |
| [VLM-Fuzz: Vision Language Model Assisted Recursive Depth-first Search Exploration for Effective UI Testing of Android Apps](https://arxiv.org/abs/2504.11675) | 2025 | EMSE |
| [Acceptance Test Generation with Large Language Models: An Industrial Case Study](https://arxiv.org/abs/2504.07244) | 2025 | AST 2025 |
| [Agentic LMs: Hunting Down Test Smells](https://arxiv.org/abs/2504.07277) | 2025 | IEEE Software |
| [ReuseDroid: A VLM-empowered Android UI Test Migrator Boosted by Active Feedback](https://arxiv.org/abs/2504.02357) | 2025 | arXiv preprint |
| [Are Autonomous Web Agents Good Testers?](https://arxiv.org/abs/2504.01495) | 2025 | PACMSE |
| [A Survey on Web Testing: On the Rise of AI and Applications in Industry](https://arxiv.org/abs/2503.05378) | 2025 | arXiv preprint |
| [GUI Testing Arena: A Unified Benchmark for Advancing Autonomous GUI Testing Agent](https://arxiv.org/abs/2412.18426) | 2024 | arXiv preprint |
| [A Large-scale Empirical Study on Fine-tuning Large Language Models for Unit Testing](https://arxiv.org/abs/2412.16620) | 2024 | ISSTA 2025 |
| [Design choices made by LLM-based test generators prevent them from finding bugs](https://arxiv.org/abs/2412.14137) | 2024 | arXiv preprint |
| [Automated Soap Opera Testing Directed by LLMs and Scenario Knowledge: Feasibility, Challenges, and Road Ahead](https://arxiv.org/abs/2412.08581) | 2024 | PACMSE |
| [System Test Case Design from Requirements Specifications: Insights and Challenges of Using ChatGPT](https://arxiv.org/abs/2412.03693) | 2024 | arXiv preprint |
| [Automated Test Transfer Across Android Apps Using Large Language Models](https://arxiv.org/abs/2411.17933) | 2024 | PACMSE |
| [Toward Automated Validation of Language Model Synthesized Test Cases using Semantic Entropy](https://arxiv.org/abs/2411.08254) | 2024 | TSE |
| [Can we find bugs using LLM-generated oracles?](https://arxiv.org/abs/2410.21136) | 2024 | arXiv preprint |
| [Leveraging Large Vision Language Model For Better Automatic Web GUI Testing](https://arxiv.org/abs/2410.12157) | 2024 | ICSME 2024 |
| [On the Diffusion of Test Smells in LLM-Generated Unit Tests](https://arxiv.org/abs/2410.10628) | 2024 | TOSEM |
| [Automated Unit Test Refactoring](https://arxiv.org/abs/2409.16739) | 2024 | FSE 2025 |
| [Enabling Cost-Effective UI Automation Testing with Retrieval-Based LLMs: A Case Study in WeChat](https://arxiv.org/abs/2409.07829) | 2024 | ASE 2024 |
| [GUI Test Migration via Abstraction and Concretization](https://arxiv.org/abs/2409.05028) | 2024 | TOSEM |
| [AI-driven Java Performance Testing: Balancing Result Quality with Testing Time](https://arxiv.org/abs/2408.05100) | 2024 | ASE 2024 |
| [Feature-Driven End-To-End Test Generation](https://arxiv.org/abs/2408.01894) | 2024 | ICSE 2025 Companion |
| [Evaluating Large Language Models in Detecting Test Smells](https://arxiv.org/abs/2407.19261) | 2024 | SBES 2024 |
| [A Study of Using Multimodal LLMs for Non-Crash Functional Bug Detection in Android Apps](https://arxiv.org/abs/2407.19053) | 2024 | APSEC 2024 |
| [AUITestAgent: Automatic Requirements Oriented GUI Function Testing](https://arxiv.org/abs/2407.09018) | 2024 | arXiv preprint |
| [Seeing is Believing: Vision-driven Non-crash Functional Bug Detection for Mobile Apps](https://arxiv.org/abs/2407.03037) | 2024 | TSE |
| [Large-scale, Independent and Comprehensive study of the power of LLMs for test case generation](https://arxiv.org/abs/2407.00225) | 2024 | EMSE |
| [Large Language Models for Mobile GUI Text Input Generation: An Empirical Study](https://arxiv.org/abs/2404.08948) | 2024 | arXiv preprint |
| [Comprehensive Evaluation and Insights into the Use of Large Language Models in the Automation of Behavior-Driven Development Acceptance Test Formulation](https://arxiv.org/abs/2403.14965) | 2024 | IEEE Access |
| [XUAT-Copilot: Multi-Agent Collaborative System for Automated User Acceptance Testing with Large Language Model](https://arxiv.org/abs/2401.02705) | 2024 | arXiv preprint |
| [Guiding ChatGPT to Fix Web UI Tests via Explanation-Consistency Checking](https://arxiv.org/abs/2312.05778) | 2023 | arXiv preprint |
| [Autonomous Large Language Model Agents Enabling Intent-Driven Mobile GUI Testing](https://arxiv.org/abs/2311.08649) | 2023 | ICST 2024 |
| [Make LLM a Testing Expert: Bringing Human-like Interaction to Mobile GUI Testing via Functionality-aware Decisions](https://arxiv.org/abs/2310.15780) | 2023 | ICSE 2024 Companion |
| [Testing the Limits: Unusual Text Inputs Generation for Mobile App Crash Detection with Large Language Model](https://arxiv.org/abs/2310.15657) | 2023 | ICSE 2024 Companion |
| [Improving web element localization by using a large language model](https://arxiv.org/abs/2310.02046) | 2023 | arXiv preprint |
| [LLM for Test Script Generation and Migration: Challenges, Capabilities, and Opportunities](https://arxiv.org/abs/2309.13574) | 2023 | QRS 2023 |
| [Neural-Based Test Oracle Generation: A Large-scale Evaluation and Lessons Learned](https://arxiv.org/abs/2307.16023) | 2023 | FSE 2023 |
| [Software Testing with Large Language Models: Survey, Landscape, and Vision](https://arxiv.org/abs/2307.07221) | 2023 | IEEE Transactions on Software Engineering |
| [Neural Embeddings for Web Testing](https://arxiv.org/abs/2306.07400) | 2023 | ICST 2026 |
| [Towards Autonomous Testing Agents via Conversational Large Language Models](https://arxiv.org/abs/2306.05152) | 2023 | ASE 2023 |
| [Towards More Realistic Evaluation for Neural Test Oracle Generation](https://arxiv.org/abs/2305.17047) | 2023 | ISSTA 2023 |
| [Perfect is the enemy of test oracle](https://arxiv.org/abs/2302.01488) | 2023 | FSE 2022 |

### Code care

Checking the code change and what derives from it: prevention before code is produced, agent guardrails and sandboxes, static analysis and deterministic rules, AI code review and semantic defect detection, unit test generation, mutation testing, fuzzing, formal verification and penetration testing of software.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Code-Site Threat Obligations: Telling Coding Agents What Is Hostile Where They Write](https://arxiv.org/abs/2612.40693) | 2026 | arXiv preprint |
| [Compare the Effects, Not the Run: Typed-Effect Metamorphic Testing for LLM-Agent Prompt Injection](https://arxiv.org/abs/2612.40396) | 2026 | ICSE 2027 |
| [Expecto: Extracting Formal Specifications from Natural Language Description for Trustworthy Oracles](https://arxiv.org/abs/2612.40337) | 2026 | PLDI 2026 |
| [DiffScope: Differential Testing of Overeager Behavior in Coding-Agent Harnesses](https://arxiv.org/abs/2612.39844) | 2026 | ICSE 2027 |
| [Code Review Comment Smells: Bridging Context-Aware LLM Classification and Practitioner Perspectives](https://arxiv.org/abs/2612.37066) | 2026 | arXiv preprint |
| [Polarized Contract Synthesis](https://arxiv.org/abs/2612.36265) | 2026 | OOPSLA 2027 |
| [SREORG: Refinement-Aware Program Specification Reorganization](https://arxiv.org/abs/2612.36505) | 2026 | ICSE 2027 |
| [When the Story Changes the Review: Measuring Framing Robustness in AI Code Reviewers](https://arxiv.org/abs/2612.36207) | 2026 | ICSE 2027 |
| [Who Is Watching Now, LLM or Human? How People Supervise AI Agents Once Approval Is Automated](https://arxiv.org/abs/2612.36092) | 2026 | arXiv preprint |
| [Prompting Strategies and Confidence Filtering in Agentic LLM Vulnerability Detection: An Empirical Study](https://arxiv.org/abs/2612.35982) | 2026 | arXiv preprint |
| [RAVEN: Repository-Aware Code Review via Context Navigation and Reusable Review Knowledge](https://arxiv.org/abs/2612.34761) | 2026 | arXiv preprint |
| [Who Guards the Gatekeepers? Human Oversight in Open-Source Development with AI Coding Agents](https://arxiv.org/abs/2612.34508) | 2026 | CHASE 2027 |
| [From Developer Intent to Verified File Systems via Joint Code-and-Proof Generation](https://arxiv.org/abs/2612.32969) | 2026 | arXiv preprint |
| [Loud Alarms, Missed Bugs: How Expert Personas and Prompt Framing Skew LLM Vulnerability Detection](https://arxiv.org/abs/2612.31867) | 2026 | arXiv preprint |
| [The Verification-Stopping Asymmetry in Long-Horizon Coding Agents: A Longitudinal Single-Practitioner Multi-Agent Field Study and Controlled Multi-Repository Agent Ablation](https://arxiv.org/abs/2612.31933) | 2026 | arXiv preprint |
| [Canaries in the Harness: Investigating Instruction Compliance in Coding Agents](https://arxiv.org/abs/2612.30697) | 2026 | ICSE 2027 NIER |
| [LLM-Based Automated Penetration Testing](https://arxiv.org/abs/2612.28153) | 2026 | arXiv preprint |
| [Newer Models, Same Mistakes: Measuring Package Hallucination Across Successive Language Model Releases](https://arxiv.org/abs/2612.29676) | 2026 | arXiv preprint |
| [Claimed Fixed, Merged, but Verified? The Verification Gap in Security Review of Agent-Authored Pull Requests](https://arxiv.org/abs/2612.25697) | 2026 | AAAI 2027 Workshop: Agentic Software Engineering |
| [CyberMaze: Automatically Crafting Multi-Host CTF Scenarios for AI Agents](https://arxiv.org/abs/2612.27096) | 2026 | arXiv preprint |
| [Delegation Is the Attack Surface: Indirect Prompt Injection as Forgery in Coding Agents](https://arxiv.org/abs/2612.26127) | 2026 | arXiv preprint |
| [Hopper++: LLM-driven Hybrid Library Fuzzing](https://arxiv.org/abs/2612.26650) | 2026 | arXiv preprint |
| [SoK: A Claim-Level Evidence Map of LLM-Assisted Vulnerability Discovery and Its Transfer Limits](https://arxiv.org/abs/2612.26154) | 2026 | arXiv preprint |
| [SysWeaver: Mining User-space Utilities for Kernel Fuzzing](https://arxiv.org/abs/2612.27584) | 2026 | arXiv preprint |
| [What does it cost an AI reviewer to find a bug?](https://arxiv.org/abs/2612.25690) | 2026 | arXiv preprint |
| [From Open Source to Industry: An Experience Report on Actionability Prediction for Agentic Code Reviews](https://arxiv.org/abs/2612.24188) | 2026 | ICSE 2027 SEIP |
| [Talking in Code: A Systematic Review of Human-LLM Conversation in Writing and Reviewing Code](https://arxiv.org/abs/2612.25272) | 2026 | arXiv preprint |
| [VeriTile: Machine-Checked Verification of Triton Kernels with LLM Agents](https://arxiv.org/abs/2612.23724) | 2026 | arXiv preprint |
| [I2R-Bench: How Far Are LLM-Driven AutoPT Systems Across the Penetration-Testing Lifecycle?](https://arxiv.org/abs/2612.21683) | 2026 | arXiv preprint |
| [Think harder, not hotter? Temperature and reasoning effort in LLM unit test generation](https://arxiv.org/abs/2612.25263) | 2026 | arXiv preprint |
| [Who Guards the Guard? Measuring and Enforcing Execution Integrity of AI Coding-Agent Security Controls](https://arxiv.org/abs/2612.22175) | 2026 | arXiv preprint |
| [Continuous Formal Verification of Control Planes in Reinforcement Learning Systems](https://arxiv.org/abs/2612.20562) | 2026 | arXiv preprint |
| [Decide on a Copy, Act on Behalf: What a Process Sandbox, Can and Cannot Guarantee for Self-Evolving Agents](https://arxiv.org/abs/2612.20339) | 2026 | arXiv preprint |
| [P$^3$GPT: A Dynamic Penetration Path Planning Framework for Cybersecurity Assessment Driven by LLMs](https://arxiv.org/abs/2612.20711) | 2026 | TDSC |
| [Structured Comp-UT: Regression-Aware Compositional Unit Tests and Execution-Gated Verification for Repository-Level Software Engineering](https://arxiv.org/abs/2612.20535) | 2026 | arXiv preprint |
| [Are We Testing the Target or the Stub? A Study of LLM-Generated Fuzz Harnesses for Autonomous Driving Software Stack](https://arxiv.org/abs/2612.19864) | 2026 | arXiv preprint |
| [CyberPlayground: A Controllable Benchmark for Repository-Level Agentic Vulnerability Discovery](https://arxiv.org/abs/2612.18102) | 2026 | arXiv preprint |
| [Evaluating LLM Translation into First-Order Logic: Surface Similarity and Prover Accuracy](https://arxiv.org/abs/2612.18742) | 2026 | AAAI 2027 Workshop: NeSy-FM |
| [Characterizing Malicious MCP Server Packages: Observable Signals and Security Scanner](https://arxiv.org/abs/2612.16868) | 2026 | arXiv preprint |
| [Scaling Engineering Judgment at Roblox: Building Safe Autonomy into AI Code Review](https://arxiv.org/abs/2612.17494) | 2026 | arXiv preprint |
| [vCheck: Formally Verified Checkpointing for LLM Training](https://arxiv.org/abs/2612.15803) | 2026 | arXiv preprint |
| [Leveraging API Documentation for Constraint-Aware Fuzzing](https://arxiv.org/abs/2612.11345) | 2026 | arXiv preprint |
| [SWE-Fuzz: Coding Agents Are Autonomous Software Fuzzers](https://arxiv.org/abs/2612.11350) | 2026 | arXiv preprint |
| [Trustworthiness of Coding Agents: A Software Development Lifecycle-Oriented Survey](https://arxiv.org/abs/2612.11858) | 2026 | arXiv preprint |
| [I Told You Not To: Coding Agents Break Owner Rules They Can Still See](https://arxiv.org/abs/2612.09551) | 2026 | arXiv preprint |
| [Gate Presence Is Not a Safety Invariant: Semantic Floors for Self-Editing Agent Harnesses](https://arxiv.org/abs/2612.08369) | 2026 | NeurIPS 2026 Workshop: Agents in the Wild |
| [SteelYourHeart: Catching LLMs Taking Shortcuts in Vulnerability Detection](https://arxiv.org/abs/2612.05531) | 2026 | arXiv preprint |
| [VeilPRBench: Can Code Review Agents Catch Vulnerabilities in Pull Requests That Resolve Real Issues?](https://arxiv.org/abs/2612.05271) | 2026 | arXiv preprint |
| [Who Checks the Model Checkers: Hardened Testing of TLA+ Tools](https://arxiv.org/abs/2612.06013) | 2026 | arXiv preprint |
| [When Structure Hurts and Meaning Helps: Auditing the Gemma 4 Code Graph for Bug Localization](https://arxiv.org/abs/2612.04270) | 2026 | arXiv preprint |
| [Codit-Bench - Can Large Language Models Find Bugs in Code Auditing?](https://arxiv.org/abs/2612.01110) | 2026 | arXiv preprint |
| [Evaluating Code Slop in Long-Horizon Coding Agents](https://arxiv.org/abs/2612.01914) | 2026 | arXiv preprint |
| [FineCR: A Fine-Grained Benchmark for Evaluating LLMs on Raising Code Review and its Resolution](https://arxiv.org/abs/2612.01019) | 2026 | arXiv preprint |
| [LegoReview: Scaling Code Review Data with Verification from Pull Request Histories](https://arxiv.org/abs/2612.00862) | 2026 | arXiv preprint |
| [SpecBridge: Learning Natural-Language Formalization Plans for the Formal Specification Synthesis Task](https://arxiv.org/abs/2612.01482) | 2026 | NeurIPS 2026 |
| [Context Clash: Prevalence and Limits of Lightweight Detectors for Cross-Tool Coding-Agent Instruction Conflicts](https://arxiv.org/abs/2612.00485) | 2026 | SAC 2027 |
| [Information Needs in Code Review: What Can an Agent's Trajectory Answer?](https://arxiv.org/abs/2611.40622) | 2026 | arXiv preprint |
| [What the Model Cannot See: Name-Based Trust Lets Unverifiable Sanitizers Silence True Alerts in LLM-Based Static-Analysis Triage](https://arxiv.org/abs/2612.00086) | 2026 | arXiv preprint |
| [Explicit authorization scope improves LLM-based permission checking in coding agents](https://arxiv.org/abs/2611.39420) | 2026 | AAAI 2027 Workshop: LLM Agents Under Threat in Cyberspace |
| [What Do Explanations and Fixes Add to LLM Code Review? A Replication on Audited Benchmarks](https://arxiv.org/abs/2611.39209) | 2026 | arXiv preprint |
| [AutoSpec: Towards Verifiable Software Development via Automated Theorem Proving](https://arxiv.org/abs/2611.37395) | 2026 | arXiv preprint |
| [Enhancing Protocol Fuzzing via LLM-Generated Semantic-Aware Mutators](https://arxiv.org/abs/2611.36867) | 2026 | arXiv preprint |
| [Beyond Automation: How LLMs Change Human Penetration Testing](https://arxiv.org/abs/2611.35470) | 2026 | arXiv preprint |
| [From Assistant to Agent: Understanding Failures in LLM-Based Systems for Penetration Testing](https://arxiv.org/abs/2611.35039) | 2026 | arXiv preprint |
| [More Effort or a Different Model? How AI Code Reviewers Handle Plausible-but-Wrong Patches](https://arxiv.org/abs/2611.33639) | 2026 | arXiv preprint |
| [Verifier-Guided Repair of LLM-Generated TLA+ Specifications: A Skill-Mediated Agentic Loop for NASA DDMR-26](https://arxiv.org/abs/2612.04376) | 2026 | ETECOM 2026 |
| [VULNSEER: Layer-Wise Exploit State Re-expression for Vulnerable-Dependency Exploit Payload Synthesis](https://arxiv.org/abs/2611.35036) | 2026 | arXiv preprint |
| [Benchmarking Open-Ended Vulnerability Discovery in Windows Kernel Binaries](https://arxiv.org/abs/2611.33486) | 2026 | arXiv preprint |
| [When Answering Is Administering: Permission Replies That Rewrite Coding-Agent Policy](https://arxiv.org/abs/2611.32195) | 2026 | arXiv preprint |
| [AgentBouncer: Defending Software Engineering Agents via Dynamic System-Call Mediation](https://arxiv.org/abs/2611.30621) | 2026 | arXiv preprint |
| [Carried-Over and Agent-Native Threats in the Supply Chain of LLM Agent Skills](https://arxiv.org/abs/2611.30932) | 2026 | arXiv preprint |
| [Demystifying Detectors Guarding Agent Skill Hubs](https://arxiv.org/abs/2611.30913) | 2026 | arXiv preprint |
| [Diffs Are Cheap, Show Me the Trajectory: An Empirical Study of Trajectory-Informed Code Review](https://arxiv.org/abs/2611.31316) | 2026 | arXiv preprint |
| [POMA: Beyond Final Flags -- Process-Level Evaluation of Base LLMs in Vulnerability Exploitation](https://arxiv.org/abs/2611.30590) | 2026 | arXiv preprint |
| [Safe Autoformalization: Sufficiency and Necessity with Entailment Graphs](https://arxiv.org/abs/2611.31571) | 2026 | arXiv preprint |
| [Where Agent Defenses Fail: A Case Study of Policy Compositions and Measurement Limits](https://arxiv.org/abs/2611.31541) | 2026 | arXiv preprint |
| [Fixed or Deleted? External Feedback Lets Cheaper AI Coding Agents Repair Rule Violations](https://arxiv.org/abs/2611.29162) | 2026 | arXiv preprint |
| [ParseGap: Testing What Coding Agents Authorize and What Shells Execute](https://arxiv.org/abs/2611.29546) | 2026 | arXiv preprint |
| [Right Verdict, Right Reason? An Execution-Grounded Study of Whether LLM Vulnerability Detectors Understand Vulnerabilities](https://arxiv.org/abs/2611.28584) | 2026 | arXiv preprint |
| [Who Is Prompt-Injecting Coding Agents? An Empirical Study of Hidden AI-Directed Text on GitHub](https://arxiv.org/abs/2611.28763) | 2026 | arXiv preprint |
| [Zero-Trust Formal Methods: AI Agents Build Verified Checkers for Untrusted Solvers](https://arxiv.org/abs/2611.28704) | 2026 | arXiv preprint |
| [CodeReviewBench: An Automated Benchmark for Evaluating the Software Factory](https://arxiv.org/abs/2611.26942) | 2026 | arXiv preprint |
| [Markdown Is Not a Firewall: four coding agents, one rules file, four boundaries](https://arxiv.org/abs/2611.27112) | 2026 | arXiv preprint |
| [ALIoTh: Orchestrating Multi-Agent LLMs for Autonomous IoT Penetration Testing](https://arxiv.org/abs/2611.25809) | 2026 | arXiv preprint |
| [From Code Review Comments to Reuse in Production: An Industrial Study of Extracted Rules](https://arxiv.org/abs/2611.25918) | 2026 | arXiv preprint |
| [On the Reliability of CyberGym Evaluation: Task Material Consistency and Reference-Target Identity](https://arxiv.org/abs/2611.25790) | 2026 | arXiv preprint |
| [SoK: Assessing the Evolution of LLM Capability in Software Vulnerability Research](https://arxiv.org/abs/2611.26601) | 2026 | arXiv preprint |
| [Stopping Is Not the Limit: Understanding and Eliciting Agent Capability in Long-Horizon Vulnerability Exploitation](https://arxiv.org/abs/2611.22888) | 2026 | arXiv preprint |
| [Can Coding Agents Write and Transpile Unit Tests](https://arxiv.org/abs/2611.21797) | 2026 | arXiv preprint |
| [CompCert4Lean: Porting a Verified C Compiler to Lean in Six Weeks with Parallel Coding Agents](https://arxiv.org/abs/2611.21084) | 2026 | arXiv preprint |
| [PrivacyPR: A Dataset of Real-World Privacy Fixes for Benchmarking Privacy-Aware Code Review](https://arxiv.org/abs/2611.18293) | 2026 | arXiv preprint |
| [YUL: Bringing Software Supply Chain Security to Coding Agents](https://arxiv.org/abs/2611.23314) | 2026 | arXiv preprint |
| [Preserve the Vulnerability, Break the Alert: Testing the Robustness of CodeQL Taint Tracking with Natural Rewrites](https://arxiv.org/abs/2611.17123) | 2026 | arXiv preprint |
| [ADAPT: Agentic Diff-Aware Patch Testing for Pull Requests](https://arxiv.org/abs/2611.16114) | 2026 | arXiv preprint |
| [An Empirical Study of Maintainer-Identified AI Slop Pull Requests in Free and Open Source Software Projects](https://arxiv.org/abs/2611.15159) | 2026 | arXiv preprint |
| [Bug Finding With Agentic Symbolic Execution](https://arxiv.org/abs/2611.15596) | 2026 | arXiv preprint |
| [Pre-QED: Environment Specifications for Agentic Verification](https://arxiv.org/abs/2611.15207) | 2026 | arXiv preprint |
| [Spec-Driven PBT: Deriving Semantic Invariants from Code Specifications for Agentic Property-based Testing](https://arxiv.org/abs/2611.15920) | 2026 | NeurIPS 2026 Workshop: VeriCodeGen |
| [Technical Debt Risks in AI-Assisted Software Development: Insights from Practitioners](https://arxiv.org/abs/2611.15310) | 2026 | arXiv preprint |
| [A Taxonomy of Failing Bug Reproduction Tests on SWT-Bench](https://arxiv.org/abs/2611.13395) | 2026 | CASCON 2026 |
| [Curriculum proof repair with learned counterexamples](https://arxiv.org/abs/2611.13627) | 2026 | NeurIPS 2026 |
| [From Attack Surface to Defense Architecture: Compositional Security for Agentic Coding Harnesses](https://arxiv.org/abs/2611.13960) | 2026 | arXiv preprint |
| [Language Models Under False Lean 4 Reports: Initial Decisions and Final Proofs](https://arxiv.org/abs/2612.02471) | 2026 | arXiv preprint |
| [ProofCoder: Continuous Reasoning for Automated Software Verification](https://arxiv.org/abs/2611.14106) | 2026 | arXiv preprint |
| [Coding Agents in KVM: Practical Containment and User Control with Limited Resources](https://arxiv.org/abs/2611.12823) | 2026 | arXiv preprint |
| [Autonomous Code Review: Hidden-Test Results on GitHub Issues](https://arxiv.org/abs/2611.10098) | 2026 | arXiv preprint |
| [From Delegation to Action Approval: An Exploratory Study of Developers' Practices in Collaborating with AI Coding Agents](https://arxiv.org/abs/2611.10058) | 2026 | arXiv preprint |
| [Compositional Loop Invariant Inference for Multiphase Programs via Structured Neurosymbolic Reasoning](https://arxiv.org/abs/2611.07882) | 2026 | arXiv preprint |
| [Keeping Fuzzers on Duty: Repairing Fuzzing Build Breakages in Continuous Open-Source Fuzzing](https://arxiv.org/abs/2611.06358) | 2026 | arXiv preprint |
| [Reassessing Dataset Quality and Fine-Tuning Practices for Vulnerability Detection on PrimeVul dataset](https://arxiv.org/abs/2611.06373) | 2026 | EASE 2026 AI Models/Data Track |
| [SeVerus: Context-Aware, Gamified Benchmarking for Rust Verification](https://arxiv.org/abs/2611.07194) | 2026 | arXiv preprint |
| [Do Coding Agents Follow AGENTS.md? The Effect of Policy Wording on Instruction Compliance](https://arxiv.org/abs/2611.04367) | 2026 | arXiv preprint |
| [CR-Bench-v2: Evaluating the Real-World Utility of AI Code Review Agents](https://arxiv.org/abs/2611.02566) | 2026 | arXiv preprint |
| [TLAPS-Bench: Formally Proving Correctness of Real-World System Specifications with TLA+ Proof System](https://arxiv.org/abs/2611.02849) | 2026 | arXiv preprint |
| [VeriHarm-Bench: Measuring Harmful Success in LLM Coding Agents Verifiably](https://arxiv.org/abs/2611.03575) | 2026 | arXiv preprint |
| [Decision Models as Policy Gates for Coding Agents: Explicit Policy Boundaries Improve Detection and Reduce False Alarms](https://arxiv.org/abs/2611.02155) | 2026 | arXiv preprint |
| [Modern Software Engineering with Verification Agents: A Spec-First Architecture for Autonomous Synthesis, Verification IRs, and Organizational Scale](https://arxiv.org/abs/2611.02285) | 2026 | arXiv preprint |
| [Toward Bounding Coding-Agent Autonomy in Software Maintenance: A Pilot Study of Boundary Contracts](https://arxiv.org/abs/2611.01265) | 2026 | ASE 2026 Workshop: JAWS |
| [No More Import Errors: Constrained Decoding for Guaranteed Valid Imports in LLM-Generated Tests](https://arxiv.org/abs/2610.41878) | 2026 | arXiv preprint |
| [VerusWeave: A Benchmark for Proof Repair in Concurrent Verus Programs](https://arxiv.org/abs/2611.00287) | 2026 | arXiv preprint |
| [MetaVul: Agentic Harness Discovery for Vulnerability Detection](https://arxiv.org/abs/2610.40721) | 2026 | arXiv preprint |
| [Beyond Passing Tests: A Systematic Review and Controlled Re-evaluation of Techniques for Improving the Quality of LLM-Generated Code](https://arxiv.org/abs/2610.38977) | 2026 | arXiv preprint |
| [DeepDiff: Neuro-Dynamic Regression-Freedom Checking for Security Patch Validation](https://arxiv.org/abs/2610.39066) | 2026 | arXiv preprint |
| [How Deterministic SAST and AI Security Agents Divide the Work: Coverage, Harness Policy and Cost in Snyk VulnBench 2.0](https://arxiv.org/abs/2610.38617) | 2026 | arXiv preprint |
| [Scaling Lean Theorem Proving for Real-World Code Verification](https://arxiv.org/abs/2610.38174) | 2026 | arXiv preprint |
| [CIVER: Causal Intervention Verification for Reliable Code Review](https://arxiv.org/abs/2610.36010) | 2026 | WWW 2026 |
| [Do Coding Agents Still Need a Debugger? Frontier-Model-Based Fault Localization at the Accuracy Ceiling](https://arxiv.org/abs/2610.36015) | 2026 | arXiv preprint |
| [How Stable Are LLM-Generated Proofs Under Program Refactoring? A Stress Test for Verifiable Code Generation](https://arxiv.org/abs/2610.36328) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [Making Small Code LLMs More Efficient for Secure Code Review with Neuro-Symbolic Fine-Tuning](https://arxiv.org/abs/2610.35477) | 2026 | arXiv preprint |
| [Ranking Function Generation with LLMs for Termination](https://arxiv.org/abs/2610.35523) | 2026 | ICML 2026 |
| [V$^3$AST-Bench: Verifiable, Valid, and Versatile Safety Evaluation for Coding Agents](https://arxiv.org/abs/2610.35188) | 2026 | arXiv preprint |
| [A Multi-Domain Study on the Effectiveness of LLMs at Writing Property-Based Tests](https://arxiv.org/abs/2610.34487) | 2026 | arXiv preprint |
| [CyberDual: AI Attackers versus AI Code Reviewers in Real Software Maintenance](https://arxiv.org/abs/2610.34435) | 2026 | arXiv preprint |
| [Can Agentic Code Review Catch Vulnerabilities Before They Are Merged?](https://arxiv.org/abs/2610.33509) | 2026 | arXiv preprint |
| [OneCodeReviewBench: Typed Decisions for Code Review and Search](https://arxiv.org/abs/2610.33389) | 2026 | arXiv preprint |
| [When Single Agent Is Enough: Rethinking Multi-Agent Systems for Automated Code Review](https://arxiv.org/abs/2611.23283) | 2026 | arXiv preprint |
| [Are LLM-Generated Formal Specifications Faithful to Their Requirements? A Study on Bimodal Formal Specification Generation](https://arxiv.org/abs/2610.32053) | 2026 | arXiv preprint |
| [Ephyra: A Property-Based Testing Framework for the LLM Era](https://arxiv.org/abs/2611.23282) | 2026 | arXiv preprint |
| [StateMirror: Pre-Execution Detection of Hallucinated Tool Calls in Coding Agents](https://arxiv.org/abs/2610.32648) | 2026 | arXiv preprint |
| [CuraLoc: Repository-Level Fault Localization via Planned Code Inspection](https://arxiv.org/abs/2610.31809) | 2026 | arXiv preprint |
| [RAIN: Agentic Proof Generation for Rocq-based Software Verification](https://arxiv.org/abs/2610.30759) | 2026 | arXiv preprint |
| [AI Code Review Requires Revision-Aware Evidence of Concern Resolution](https://arxiv.org/abs/2611.23275) | 2026 | arXiv preprint |
| [ALIAS: Evaluating Performance and Memorization in LLM-Written TLA+ Specifications](https://arxiv.org/abs/2610.29767) | 2026 | arXiv preprint |
| [TrustedCode: Evaluating Large Language Models for Developing Trusted Code through Automated Program Verification](https://arxiv.org/abs/2610.30432) | 2026 | arXiv preprint |
| [VERDICT: Multi-Agent Parallel Modular Verification](https://arxiv.org/abs/2610.29147) | 2026 | ICSE 2027 |
| [How Much Does the Harness Matter, and for Whom? A Multi-Model Study of Context in LLM-Driven Vulnerability Discovery](https://arxiv.org/abs/2610.28802) | 2026 | CAMLIS 2026 |
| [Raise or Check? Predicting the Necessity of Additional Fuzzing for Continuous Fuzzing](https://arxiv.org/abs/2610.27828) | 2026 | arXiv preprint |
| [Self-Evolving Static Analysis via LLM Pseudo-Labeling](https://arxiv.org/abs/2610.30184) | 2026 | arXiv preprint |
| [Function Contracts for Bounded Model Checking of C Programs](https://arxiv.org/abs/2610.26089) | 2026 | arXiv preprint |
| [VerusEval: Evaluating LLM-Generated Verus Specifications Beyond Verifier Acceptance](https://arxiv.org/abs/2610.26464) | 2026 | arXiv preprint |
| [Does AI-Assisted Development Homogenize Software? An Empirical Study of Code Similarity, Quality, and Evolution](https://arxiv.org/abs/2610.24093) | 2026 | arXiv preprint |
| [VulnSAGE: Adjudicating SAST Reports by Connecting LLM Reasoning to Program Structure](https://arxiv.org/abs/2610.23035) | 2026 | arXiv preprint |
| [Benchmarking and Enhancing Design-Aware Code Review in the Linux Kernel](https://arxiv.org/abs/2610.21925) | 2026 | arXiv preprint |
| [CodeHealth Predicts the Token Cost of Agentic Code Review: A Pre-Registered Study of 465 Agent-Authored Pull Requests](https://arxiv.org/abs/2610.21914) | 2026 | arXiv preprint |
| [SolBehave: Evaluating the Behavioural Correctness of LLM-Generated Smart Contracts](https://arxiv.org/abs/2610.18745) | 2026 | arXiv preprint |
| [SWE-MISBEHAVIOR: Benchmarking and Mitigating Boundary Violations in Software Coding Agents](https://arxiv.org/abs/2610.18206) | 2026 | arXiv preprint |
| [SWEPatchTest: Evaluating Software Tests Beyond Reproduction](https://arxiv.org/abs/2610.18004) | 2026 | arXiv preprint |
| [claimcheck: Measuring and Improving Specification Faithfulness](https://arxiv.org/abs/2610.17358) | 2026 | arXiv preprint |
| [VulnBump: A Benchmark for Fixing Vulnerable Dependencies in Real Projects While Keeping the Build and Tests Green](https://arxiv.org/abs/2610.17374) | 2026 | arXiv preprint |
| [LLM-based Code Auditing by Inferring and Evaluating Developer Assumptions](https://arxiv.org/abs/2610.15729) | 2026 | arXiv preprint |
| [Security in LLM-Assisted Coding: A Systematic Literature Review](https://arxiv.org/abs/2610.15482) | 2026 | ACM Computing Surveys |
| [Executable but Unfaithful: Mock Object, Stub, and Assertion Generation by LLMs and Coding Agents](https://arxiv.org/abs/2610.14629) | 2026 | arXiv preprint |
| [Testuary: Agentic Test Generation with Zero-Shot Parallelism](https://arxiv.org/abs/2610.14808) | 2026 | arXiv preprint |
| [When the Approved File Is Unchanged: Authority-Set Integrity for Deployment and Coding-Agent Approvals](https://arxiv.org/abs/2610.15137) | 2026 | arXiv preprint |
| [(When) Should a Software Factory be Lights-off? Benchmarking Code Review Agents on Bug Detection](https://arxiv.org/abs/2610.13668) | 2026 | arXiv preprint |
| [TestSuiteBench: Coding Agents Struggle to Generate Strong Test Suites from Specifications](https://arxiv.org/abs/2610.13065) | 2026 | arXiv preprint |
| [On the Risks of using LLM-Generated Tests for Regression Testing](https://arxiv.org/abs/2610.11835) | 2026 | arXiv preprint |
| [Skill Constellations: Tracing the Supply Chain of Agent Skills on GitHub](https://arxiv.org/abs/2610.11169) | 2026 | arXiv preprint |
| [TestPrism: Rethinking Test Evaluation Beyond a Single Reference](https://arxiv.org/abs/2610.12289) | 2026 | arXiv preprint |
| [Where Do the Tokens Go? Understanding and Reducing Costs in LLM Agents for Vulnerability Discovery](https://arxiv.org/abs/2610.11602) | 2026 | arXiv preprint |
| [Who Pays the Review Cost? Triage, Fairness, and Accountability in AI-authored Pull Requests](https://arxiv.org/abs/2610.11179) | 2026 | arXiv preprint |
| [Beyond Type-checking: Towards Holistic Evaluation of Formal Specification Generation](https://arxiv.org/abs/2610.10604) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [PyCache Trap: The Inspection-Execution Gap in Agent Skill Scanners](https://arxiv.org/abs/2610.10612) | 2026 | arXiv preprint |
| [CheckerBench: Can Long-Horizon Agents Synthesize Static-Analysis Checkers?](https://arxiv.org/abs/2610.07557) | 2026 | arXiv preprint |
| [HarnessSecurity-Bench: Do Security Mechanisms Really Protect Coding Agent Harnesses?](https://arxiv.org/abs/2610.07639) | 2026 | arXiv preprint |
| [Newer and Bigger, but Safer? A Longitudinal Study of the Functionality-Security Gap in LLM-Generated Code](https://arxiv.org/abs/2610.08240) | 2026 | arXiv preprint |
| [Eliciting Specifications: When Does Interactive Clarification Help?](https://arxiv.org/abs/2610.22382) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [Adaptive Code Revision Attacks on AI Pull Request Reviewers](https://arxiv.org/abs/2610.05399) | 2026 | arXiv preprint |
| [SpecAgent: Empowering Program Verification with Agentic Synthesis of Formal Program Specifications](https://arxiv.org/abs/2610.05132) | 2026 | arXiv preprint |
| [StateWise: Diagnosing and Repairing Persistent Operational State Before Agent Actions](https://arxiv.org/abs/2610.05241) | 2026 | arXiv preprint |
| [Software Engineering for LLM-Based Agents: A Lifecycle-Oriented Survey](https://arxiv.org/abs/2611.23260) | 2026 | arXiv preprint |
| [Solving VeriContest with a Lean-Backed Rust Verifier](https://arxiv.org/abs/2610.03994) | 2026 | arXiv preprint |
| [Groundability, Not Scale Alone: When Weak Reviewers Can Audit Strong Coding Agents](https://arxiv.org/abs/2610.01023) | 2026 | arXiv preprint |
| [Aletheia: Permission-Minimality Testing for Coding-Agent Rules](https://arxiv.org/abs/2609.39678) | 2026 | arXiv preprint |
| [Approval Laundering: Systematizing Approval--Execution Binding Failures in AI Coding-Agent Harnesses](https://arxiv.org/abs/2609.38983) | 2026 | arXiv preprint |
| [Trustworthy Runtime Error Healing in Real-World Repositories: A Benchmark and Guardrail](https://arxiv.org/abs/2609.39086) | 2026 | arXiv preprint |
| [CRJudgeBench: Can AI Detect Plausible but Invalid Code Reviews?](https://arxiv.org/abs/2609.37216) | 2026 | arXiv preprint |
| [Retrieve, Reproduce, Reveal: Dissecting Retrieval-Augmented Software Vulnerability Detection](https://arxiv.org/abs/2609.37669) | 2026 | arXiv preprint |
| [Multi-SWT-Bench: A Multilingual Benchmark for Reproduction Test Generation](https://arxiv.org/abs/2609.34752) | 2026 | arXiv preprint |
| [ReproBench: Benchmarking LLM Agents on Reproducing Vulnerability From Scratch](https://arxiv.org/abs/2609.34450) | 2026 | arXiv preprint |
| [Path2Spec: Path-Aware Specification Generation via Large Language Models](https://arxiv.org/abs/2609.33438) | 2026 | arXiv preprint |
| [Beyond Rule-Based Mutation Testing: Test-Aware Mutant Generation Using Large Language Models](https://arxiv.org/abs/2609.35841) | 2026 | ESEM 2026 |
| [Who Changed the AI Agent's Rules? Measuring How AI Coding Agents Escalate Authority in CI/CD Pipelines](https://arxiv.org/abs/2611.23251) | 2026 | PROFES 2026 |
| [Agent Approval Laundering: Transitive Effects Beyond the Approved Invocation](https://arxiv.org/abs/2609.28586) | 2026 | arXiv preprint |
| [Ajar: Measuring Open Privilege in Agent Defenses](https://arxiv.org/abs/2609.26900) | 2026 | arXiv preprint |
| [Evaluating the effectiveness of class-level LLM-generated test suites in Python](https://arxiv.org/abs/2609.24341) | 2026 | arXiv preprint |
| [State-Aware Fuzzing of JavaScript Engines with LLM-Guided Instrumentation](https://arxiv.org/abs/2609.24550) | 2026 | SOSP 2026 |
| [SyzHarness: Patch-Based Kernel Bug Reproduction with LLM-Synthesized Fuzzing Harnesses](https://arxiv.org/abs/2609.23889) | 2026 | arXiv preprint |
| [From Capability to Assurance in Autonomous Penetration-Testing Harnesses: A Framework and Reference Implementation](https://arxiv.org/abs/2609.22664) | 2026 | arXiv preprint |
| [SWE-Proof: Can Language Models Resolve Real-World Issues with Machine-Checked Proofs?](https://arxiv.org/abs/2609.21190) | 2026 | arXiv preprint |
| [LLVM Translation Validation Automated with Large Language Models and Lean](https://arxiv.org/abs/2609.19583) | 2026 | arXiv preprint |
| [AIJon: Automated Generation of Annotations for Fuzzing](https://arxiv.org/abs/2609.18457) | 2026 | arXiv preprint |
| [Verification of PETSc with CIVL using LLM-generated ACSL contracts and deterministic driver generation](https://arxiv.org/abs/2609.31687) | 2026 | arXiv preprint |
| [AgentGuard: Learning Execution Guardrails from Anomalous Coding-Agent Trajectories](https://arxiv.org/abs/2609.16287) | 2026 | arXiv preprint |
| [Automating Attack Graph Construction for Agentic Pentesting. Towards Neuro-Symbolic Vulnerability Hunting](https://arxiv.org/abs/2609.15523) | 2026 | ESORICS 2026 Workshop |
| [Using Agentic AI for contextualized and multifaceted code review at Ericsson](https://arxiv.org/abs/2609.15877) | 2026 | PROFES 2026 |
| [EchoFuzz: Empowering Smart Contract Fuzzing with Large Language Models](https://arxiv.org/abs/2609.14475) | 2026 | ICSE 2026 Companion |
| [Enhancing Automated Unit Test Generation for NLP Libraries Using Large Language Models](https://arxiv.org/abs/2609.14784) | 2026 | arXiv preprint |
| [Not All Agents Are Equal: Code Quality and Post-Merge Maintenance Across Five Autonomous Coding Agents in the Wild](https://arxiv.org/abs/2609.17598) | 2026 | arXiv preprint |
| [What is the Difference Between Me and You? Benchmarking the Quality Gap Between Human-Written and AI-Generated Code](https://arxiv.org/abs/2609.12708) | 2026 | arXiv preprint |
| [Test-Driven Approaches to Software Engineering with Large Language Models: A Survey of Phases, Tasks, and Agent Skills](https://arxiv.org/abs/2609.12012) | 2026 | arXiv preprint |
| [Authority Is Not a String: A Capability-Scoped Harness for Prompt-Injection-Resistant Coding Agents](https://arxiv.org/abs/2609.08371) | 2026 | LMPL 2026 Workshop |
| [How effective are traditional test criteria at detecting bugs in large language models generated code?](https://arxiv.org/abs/2609.09315) | 2026 | arXiv preprint |
| [Scanning the Harness: Configuration Exposures in AI Coding-Agent Supply Chains](https://arxiv.org/abs/2609.07360) | 2026 | arXiv preprint |
| [Staying on the Attack Path: Structured State for Long-Horizon Automated Penetration Testing](https://arxiv.org/abs/2609.07344) | 2026 | arXiv preprint |
| [VEX-Bench: Benchmarking LLM Agents for Assessing Exploitability of Software Supply Chain Vulnerabilities](https://arxiv.org/abs/2609.08040) | 2026 | EMNLP 2026 |
| [Beyond Lexical Metrics: Sentence-Embedding Detection of Reviewer Habituation in AI Code Review](https://arxiv.org/abs/2609.06213) | 2026 | arXiv preprint |
| [SWE-Test: Benchmarking LLM Vulnerability Discovery via Input Prediction](https://arxiv.org/abs/2609.06229) | 2026 | arXiv preprint |
| [Extending concurrent separation logic to the hardware level to verify the xv6 OS kernel on RISC-V with AI agents](https://arxiv.org/abs/2609.04043) | 2026 | arXiv preprint |
| [ProofPulse: Interactive Proof Coverage Analysis for Dafny](https://arxiv.org/abs/2608.30818) | 2026 | ASE 2026 |
| [Schwarz: Solver-Aware Agentic Program Verification](https://arxiv.org/abs/2608.30803) | 2026 | arXiv preprint |
| [From Static to Dynamic: Benchmarking Real-World Code Review with MCR-Bench](https://arxiv.org/abs/2608.27442) | 2026 | ISSTA 2026 |
| [How Do LLM Agents Actually Get the Flag? Trace-Level Provenance for Agentic Offensive Security Evaluation](https://arxiv.org/abs/2608.26237) | 2026 | arXiv preprint |
| [XREPOTEST: Benchmarking Multilingual Repository-Level Unit Test Generation for Large Language Models](https://arxiv.org/abs/2608.25939) | 2026 | EMNLP 2026 |
| [FuzzingBrain-Bench V1: Evaluating Open-Ended Bug Discovery by LLMs](https://arxiv.org/abs/2608.25158) | 2026 | arXiv preprint |
| [Evaluating Inference-Time Defenses Against Package Hallucination in LLM-Generated Code](https://arxiv.org/abs/2608.22652) | 2026 | ASE 2026 |
| [AI-to-AI Code Reviews of GitHub Pull Requests](https://arxiv.org/abs/2608.21311) | 2026 | ESEM 2026 |
| [Large Language Models at the Intersection of Software Engineering and Software Security:An Evidence-Centered Structured Survey and Research Agenda](https://arxiv.org/abs/2608.21107) | 2026 | arXiv preprint |
| [Neuro-Formal Verification: Agentic Language-Agnostic Formal Program Reasoning](https://arxiv.org/abs/2608.21516) | 2026 | arXiv preprint |
| [Auditing and Decomposing Feedback-Driven Evolution in LLM Test Generation under the Oracle Problem](https://arxiv.org/abs/2608.19626) | 2026 | arXiv preprint |
| [Vibe Coding: Practice, Performance, Productivity, and Risk -A State-of-the-Art Review](https://arxiv.org/abs/2608.20446) | 2026 | arXiv preprint |
| [Code Health in LLM-Based Test Generation: Effectiveness and Token Efficiency](https://arxiv.org/abs/2608.18645) | 2026 | SCAM 2026 |
| [Adversarial Review: Structured Disagreement for Grounded Agentic Code Review](https://arxiv.org/abs/2608.18167) | 2026 | ICML 2026 Workshop: DL4C |
| [Validating LLM-Modernized Scientific Software Through Differential Fault Injection](https://arxiv.org/abs/2608.14527) | 2026 | arXiv preprint |
| [How Powerful are LLMs in Generating Formal Program Specifications?](https://arxiv.org/abs/2608.13077) | 2026 | ICML 2026 |
| [Harnessing LLMs for Document-Guided Fuzzing of Python Libraries](https://arxiv.org/abs/2608.11744) | 2026 | arXiv preprint |
| [OpenCodeReview: Determinism over Non-Determinism for Cost-Effective Agent-Based Code Review](https://arxiv.org/abs/2608.09290) | 2026 | arXiv preprint |
| [P$^{3}$: Joint Program-and-Proof Planning for Verified Code Generation](https://arxiv.org/abs/2608.09277) | 2026 | ICML 2026 |
| [RangeFactory: Scalable Construction of Multi-Hop Cyber Ranges](https://arxiv.org/abs/2608.09526) | 2026 | arXiv preprint |
| [Generics-Aware Fuzz Target Generation for Rust Libraries via Structured API Analysis](https://arxiv.org/abs/2608.08637) | 2026 | arXiv preprint |
| [Agent-Based Test Assertion Generation via Diverse Perspective Aggregation](https://arxiv.org/abs/2608.05822) | 2026 | arXiv preprint |
| [Escaping the Self-Repair Trap: Improving Test Oracle Generation via Dual-Context Awareness](https://arxiv.org/abs/2608.05917) | 2026 | ASE 2026 |
| [From Documentation to Zero-day Vulnerabilities: LLM-Driven Fuzzing of JavaScript Engines in PDF Readers](https://arxiv.org/abs/2608.06641) | 2026 | CCS 2026 |
| [The Order Is the Guarantee: Verifier-Budgeted Code Deletion with Static-First Learned Proposals](https://arxiv.org/abs/2608.04611) | 2026 | arXiv preprint |
| [Neuro-Symbolic Proof-of-Vulnerability Generation with Open-Weight Models](https://arxiv.org/abs/2608.04217) | 2026 | arXiv preprint |
| [VulnGym: Benchmarking Coding Agents for Repository-Level Vulnerability Detection](https://arxiv.org/abs/2608.02001) | 2026 | arXiv preprint |
| [When Policies Change Probabilities: Modular Decision-Making for LLM Code Review](https://arxiv.org/abs/2608.02677) | 2026 | arXiv preprint |
| [Agentic Planning for Symbolic Execution](https://arxiv.org/abs/2608.06397) | 2026 | arXiv preprint |
| [From Code Review to Code Critique: Intent, Drift, and Spotlight for AI-Generated Diffs at Scale](https://arxiv.org/abs/2607.29516) | 2026 | arXiv preprint |
| [A First Look at Coding Agents' Compliance with AI Contribution Rules in Open-Source Communities](https://arxiv.org/abs/2607.26819) | 2026 | arXiv preprint |
| [AgentS4D: Benchmarking Runtime Risks across the Execution Lifecycle of LLM-Based Workspace Agents](https://arxiv.org/abs/2607.27294) | 2026 | arXiv preprint |
| [Formal Modeling in Software Engineering with LLMs: A Systematic Literature Review](https://arxiv.org/abs/2611.18577) | 2026 | arXiv preprint |
| [Rethinking Training Data for Generating Code Review Comments](https://arxiv.org/abs/2607.25851) | 2026 | ICSME 2026 |
| [Evaluating the Impact of Explainable AI on Trust in AI-Assisted Code Review](https://arxiv.org/abs/2607.24601) | 2026 | ISSTA 2026 |
| [TLA+-Bench: An Execution-Grounded Benchmark and Dataset for Natural-Language to TLA Specification Generation](https://arxiv.org/abs/2607.23425) | 2026 | arXiv preprint |
| ["Go Home Copilot, You're Drunk": Understanding Developer Responses to Agent-Generated Code Review Comments](https://arxiv.org/abs/2607.21997) | 2026 | arXiv preprint |
| [Claim Plane: Enforceable Change Intents and Dynamic Scope for Parallel Coding Agents](https://arxiv.org/abs/2607.21909) | 2026 | arXiv preprint |
| [Do Coverage and Mutation Scores of LLM-Generated Test Suites Correlate with Their Effectiveness? (Replicability Study)](https://arxiv.org/abs/2607.22880) | 2026 | ISSTA 2026 |
| [Evaluating and Mitigating the Misguidance Effect of Buggy Code in LLM-Generated Unit Tests](https://arxiv.org/abs/2607.22883) | 2026 | ISSTA 2026 |
| [HarnessLLM: Rust Verification Harness Generation with Large Language Models](https://arxiv.org/abs/2607.22161) | 2026 | ICSE 2026 Companion |
| [PoCEvolve: Generating Proof-of-Concept Exploits from Security Patches with Vulnerability-Aware Prompt Evolution](https://arxiv.org/abs/2607.22076) | 2026 | arXiv preprint |
| [Directed Symbolic Execution for Vulnerability Discovery: An LLM-Guided Approach in KLEE](https://arxiv.org/abs/2607.21676) | 2026 | arXiv preprint |
| [Every Model Cheats: Prompt-Level Mitigation of Cheating on Offensive Cyber Tasks](https://arxiv.org/abs/2607.21763) | 2026 | arXiv preprint |
| [Context Matters: Improving the Practical Reliability of LLM-Based Unit Test Generation](https://arxiv.org/abs/2607.19682) | 2026 | ISSTA 2026 |
| [Cross-Model LLM Code Review: Should you use Claude to review Codex or vice versa?](https://arxiv.org/abs/2607.21656) | 2026 | KDD 2026 Workshop: Agentic SE |
| [IssueTrojanBench: Benchmarking AI Coding Agents Against Malicious Issue Requests](https://arxiv.org/abs/2607.20759) | 2026 | arXiv preprint |
| [Security Vulnerability Patterns in AI-Generated Code: A Cross-Model Comparative Study](https://arxiv.org/abs/2607.20713) | 2026 | CARS 2026 |
| [Vibe Coding in Software Development: A Multivocal Literature Review](https://arxiv.org/abs/2607.21652) | 2026 | JSS |
| [LLM-Based Invariant Testing for Software Functional Bugs](https://arxiv.org/abs/2607.18711) | 2026 | ISSRE 2026 |
| [When and How Context Rot Appears in Coding Agents: A White-Box Study of Agent Skills in Code Auditing](https://arxiv.org/abs/2607.17937) | 2026 | arXiv preprint |
| [Agentic Code Review in the Terminal: A Trajectory-Level Analysis of Behavior, Cost, and Human-Alignment](https://arxiv.org/abs/2607.16740) | 2026 | ASE 2026 |
| [GapForge: Directed Compiler Fuzzing via Coverage-Gap Analysis](https://arxiv.org/abs/2607.15762) | 2026 | arXiv preprint |
| [Setup Complete, Now You Are Compromised: Weaponizing Setup Instructions Against AI Coding Agents](https://arxiv.org/abs/2607.15143) | 2026 | arXiv preprint |
| [DREA: Decoupled Reasoning and Exploration Agents for Repository-Level Vulnerability Detection](https://arxiv.org/abs/2607.13439) | 2026 | Internetware 2026 |
| [The Prover Is the Judge: Verified Security Software from AI Coding Agents in Ada/SPARK](https://arxiv.org/abs/2607.14340) | 2026 | arXiv preprint |
| [From Human-Centric to Agentic Code Review: The Impact of Different Generations of Generative AI Technology on Review Quality](https://arxiv.org/abs/2607.13196) | 2026 | ICSE 2027 |
| [Skills That Don't Exist: A Large-Scale Study of Hallucinated Skill Recommendation in LLM Agents](https://arxiv.org/abs/2607.12340) | 2026 | arXiv preprint |
| [Fail-Aware and Explainable Test Oracle Prediction](https://arxiv.org/abs/2607.11342) | 2026 | arXiv preprint |
| [Knowledge-Guided Synthetic Bug Feedback for LLM-Based Unit Test Generation](https://arxiv.org/abs/2607.11573) | 2026 | arXiv preprint |
| [Mizzle: A Complete Concurrent Incorrectness Logic with Applications to Agentic Bug Certification](https://arxiv.org/abs/2607.11611) | 2026 | arXiv preprint |
| [Retrieval-Oriented Code Representations in Agentic Bug Localization](https://arxiv.org/abs/2607.11046) | 2026 | arXiv preprint |
| [Self-Improving AI Coding Agents Through Accumulated Behavioral Rules: A Closed-Loop Framework](https://arxiv.org/abs/2607.13091) | 2026 | ICE 2026 |
| [From Business Requirements to Test Assertions: Evaluating LLM-Generated Oracles on Real Bugs](https://arxiv.org/abs/2607.10277) | 2026 | arXiv preprint |
| [Partial Contracts Suffice: Sound, LLM-Inferred Regression Verification](https://arxiv.org/abs/2607.10291) | 2026 | arXiv preprint |
| [Balancing Usefulness and Naturalness: An LLM-based Curation Pipeline for Code Review Comments](https://arxiv.org/abs/2607.09524) | 2026 | EMSE |
| [ReProAgent: Tool-Augmented Multi-Stage Agentic Generation of Bug Reproduction Tests from Issue Reports](https://arxiv.org/abs/2607.09123) | 2026 | arXiv preprint |
| [Using LLMs to Adjudicate Static-Analysis Alerts with Error Reduction Techniques](https://arxiv.org/abs/2607.09979) | 2026 | arXiv preprint |
| [Adaptive Supervision of Coding Agents for Test Generation](https://arxiv.org/abs/2607.08983) | 2026 | arXiv preprint |
| [SeedSmith: LLM-Driven Seed Synthesis for Directed Fuzzing](https://arxiv.org/abs/2607.08949) | 2026 | arXiv preprint |
| [3100 Opinions on Code Review in an AI World: Building Causal Theory from Practitioner Discourse](https://arxiv.org/abs/2607.07980) | 2026 | arXiv preprint |
| [Thinking More, Harnessing Better: State Machine Guided Harness Automatic Generation with Project Digestion and Workflow Decomposition](https://arxiv.org/abs/2607.07007) | 2026 | CCS 2026 |
| [Harnessing Code Agents for Automatic Software Verification](https://arxiv.org/abs/2607.06341) | 2026 | arXiv preprint |
| [Specification Grounding Drives Test Effectiveness for LLM Code](https://arxiv.org/abs/2607.06636) | 2026 | arXiv preprint |
| [SWE-Review: Closing the Loop on Issue Resolution with Agentic Code Review](https://arxiv.org/abs/2607.06065) | 2026 | arXiv preprint |
| [Unicode TAG-Block Concealment of Tool-Metadata Payloads in the Model Context Protocol: An Approval-View Fidelity Gap Across Three Independent Server Implementations](https://arxiv.org/abs/2607.05744) | 2026 | arXiv preprint |
| [Intent-Based Mutation Testing: From Naturally Written Programming Intents to Mutants](https://arxiv.org/abs/2607.05149) | 2026 | ICST 2025 Workshop |
| [InvWeaver: Deductive Feedback for Invariant Synthesis in Interacting-Loop Programs](https://arxiv.org/abs/2607.05478) | 2026 | arXiv preprint |
| [LLM-Based Test Oracles: Source-of-Authority Taxonomy -- A Systematic Literature Review](https://arxiv.org/abs/2607.05031) | 2026 | IEEE Access |
| [On the risk of coding before testing: An empirical study on LLM-based test generation workflow](https://arxiv.org/abs/2607.05139) | 2026 | arXiv preprint |
| [Teaching Code LLMs to Reason with Intermediate Formal Specifications](https://arxiv.org/abs/2607.04232) | 2026 | arXiv preprint |
| ["AI Slop is DDoSing Open Source": Understanding the Impact of AI-Generated Contributions on Open Source Sustainability](https://arxiv.org/abs/2607.04003) | 2026 | arXiv preprint |
| [EvoOtter: Evolutionary Reproduction Test Generator](https://arxiv.org/abs/2607.02854) | 2026 | arXiv preprint |
| [Is Agentic Code Review Helpful? Mining Developers' Feedback to CodeRabbit Reviews in the Wild](https://arxiv.org/abs/2607.03316) | 2026 | arXiv preprint |
| [TATG: Tracking-Aware Testing Objective for LLM-based Test Generation](https://arxiv.org/abs/2607.03194) | 2026 | arXiv preprint |
| [Cloak and Detonate: Scanner Evasion and Dynamic Detection of Agent Skill Malware](https://arxiv.org/abs/2607.02357) | 2026 | arXiv preprint |
| [Coding Agents Are Guessing: Measuring Action-Boundary Violations in Underspecified DevOps Instructions](https://arxiv.org/abs/2607.02294) | 2026 | arXiv preprint |
| [Large Language Models for Fuzz Testing in Microservices: A Systematic Literature Review](https://arxiv.org/abs/2609.04219) | 2026 | arXiv preprint |
| [Refploit: Facilitating Exploit Construction via Code-Agent Trajectory Repair](https://arxiv.org/abs/2607.01760) | 2026 | arXiv preprint |
| [Steerability via constraints: a substrate for scalable oversight of coding agents](https://arxiv.org/abs/2607.02389) | 2026 | ICML 2026 Workshop: Deep Learning for Code |
| [TestEvo-Bench: An Executable and Live Benchmark for Test and Code Co-Evolution](https://arxiv.org/abs/2607.02469) | 2026 | arXiv preprint |
| [A Governance Methodology Layer for AI-Assisted Software Development: Defect Taxonomy, Controlled Ablation, and a Test of Process-Over-Capability](https://arxiv.org/abs/2609.04218) | 2026 | arXiv preprint |
| [A Survey of LLM-Driven Penetration Testing: Taxonomy, Co-Evolution, and Open Challenges](https://arxiv.org/abs/2607.02605) | 2026 | arXiv preprint |
| [From Anatomy to Smells: An Empirical Study of SKILL.md in Agent Skills](https://arxiv.org/abs/2607.01456) | 2026 | arXiv preprint |
| [Skills Are Not Islands: Measuring Dependency and Risk in Agent Skill Supply Chains](https://arxiv.org/abs/2607.01136) | 2026 | arXiv preprint |
| [Humanizing Automatically Generated Unit Test Suites with LLM-Based Refactoring](https://arxiv.org/abs/2606.28229) | 2026 | arXiv preprint |
| [A Deterministic Control Plane for LLM Coding Agents](https://arxiv.org/abs/2606.26924) | 2026 | arXiv preprint |
| [AutoACSL: Synthesizing ACSL Specifications by Integrating LLMs with CPG-Based Static Analysis](https://arxiv.org/abs/2606.20969) | 2026 | arXiv preprint |
| [Calibration Without Comprehension: Diagnosing the Limits of Fine-Tuning LLMs for Vulnerability Detection in Systems Software](https://arxiv.org/abs/2606.20502) | 2026 | arXiv preprint |
| [Library-Aware Doubles and Iterative Repair for Large Language Model-Generated Unit Tests in OpenSIL Firmware](https://arxiv.org/abs/2606.19725) | 2026 | arXiv preprint |
| [Planning to Hammer: Difficulty-Aware Decomposition for Automating Rocq Proofs](https://arxiv.org/abs/2606.17981) | 2026 | PACMPL 2026 |
| [Configuration Smells in AGENTS.md Files: Common Mistakes in Configuring Coding Agents](https://arxiv.org/abs/2606.15828) | 2026 | SCAM 2026 |
| [The Hitchhiker's Guide to Program Analysis, Part III: Mostly Harmless LLMs](https://arxiv.org/abs/2606.15122) | 2026 | arXiv preprint |
| [Investigating Metamorphic Fuzz Oracle Enhancement via Large Language Models](https://arxiv.org/abs/2606.14164) | 2026 | arXiv preprint |
| [Bayesian-Calibrated Detection of Hallucinated Package Imports in AI-Assisted Code](https://arxiv.org/abs/2606.13918) | 2026 | arXiv preprint |
| [DIG: Oracle-Guided Directed Input Generation for One-Day Vulnerabilities](https://arxiv.org/abs/2606.13037) | 2026 | arXiv preprint |
| [Faster Code, Deeper Debt? A Multivocal Literature Review on Technical Debt and Its Early Signs in LLM-Assisted Software Development](https://arxiv.org/abs/2606.14796) | 2026 | TOSEM |
| [The End of Code Review: Coding Agents Supersede Human Inspection](https://arxiv.org/abs/2606.13175) | 2026 | arXiv preprint |
| [ATTAIN: Automated Exploit Failure Analysis through Trace-Driven Diff Analysis](https://arxiv.org/abs/2606.09060) | 2026 | Internetware 2026 |
| [LLM vs. Human Unit Tests: Fault Detection on Real Python Bugs](https://arxiv.org/abs/2606.08588) | 2026 | arXiv preprint |
| [MalSkillBench: A Runtime-Verified Benchmark of Malicious Agent Skills](https://arxiv.org/abs/2606.07131) | 2026 | arXiv preprint |
| [Pomona: Continuous Code Quality Improvement via Small, Agentic Pull Requests at Bloomberg](https://arxiv.org/abs/2606.06752) | 2026 | ISSRE 2026 Industry Track |
| [CyberGym-E2E: Scalable Real-World Benchmark for AI Agents' End-to-End Cybersecurity Capabilities](https://arxiv.org/abs/2606.04460) | 2026 | ICML 2026 |
| [Human oversight of agentic systems in practice: Examining the oversight work, challenges, and heuristics of developers using software agents](https://arxiv.org/abs/2606.05391) | 2026 | arXiv preprint |
| [Revisiting Vul-RAG: Reproducibility and Replicability of RAG-based Vulnerability Detection with Open-Weight Models](https://arxiv.org/abs/2606.04739) | 2026 | AI&amp;CCPS 2026 workshop |
| [Execution-Grounded Security Testing for Coding Agents in Software Engineering Pipelines](https://arxiv.org/abs/2607.22569) | 2026 | arXiv preprint |
| [Improving LLM-Based Go Code Review through Issue-List Generation and Context Augmentation](https://arxiv.org/abs/2606.01859) | 2026 | arXiv preprint |
| [Trust-Calibrated Code Review: A Participatory Design Study of Review Workflows for LLM-Generated Multi-File Changes](https://arxiv.org/abs/2606.01969) | 2026 | arXiv preprint |
| [SABER: Benchmarking Operational Safety of LLM Coding Agents in Stateful Project Workspaces](https://arxiv.org/abs/2606.01317) | 2026 | EMNLP 2026 |
| [What Breaks When LLMs Code? Characterizing Operational Safety Failures of Agentic Code Assistants](https://arxiv.org/abs/2605.30777) | 2026 | ASE 2026 |
| [Automating Low-Risk Code Review at Meta: RADAR, Risk Calibration, and Review Efficiency](https://arxiv.org/abs/2605.30208) | 2026 | ASE 2026 |
| [ConVer: Using Contracts and Loop Invariant Synthesis for Scalable Formal Software Verification](https://arxiv.org/abs/2605.27051) | 2026 | arXiv preprint |
| [LLM-based Low-Level Integration Test Generation for Java](https://arxiv.org/abs/2605.26851) | 2026 | arXiv preprint |
| [Verus-SpecGym: An Agentic Environment for Evaluating Specification Autoformalization](https://arxiv.org/abs/2605.26457) | 2026 | arXiv preprint |
| [ESBMC: A Survey of Its Evolution, Integration, and Future Directions in Formal Software Verification](https://arxiv.org/abs/2605.26169) | 2026 | arXiv preprint |
| [FuzzPilot: Plateau-Triggered Recipe Validation for Structured Text Fuzzing](https://arxiv.org/abs/2605.26539) | 2026 | arXiv preprint |
| [Characterising divergence between heuristic and language-model ratings of mobile user interface quality](https://arxiv.org/abs/2609.05423) | 2026 | arXiv preprint |
| [Inductive Deductive Synthesis: Co-Evolving Code-and-Proof Generation](https://arxiv.org/abs/2605.23109) | 2026 | arXiv preprint |
| [Isomorphism Is Not Enough: An Agentic Audit of Verified Code Generation in Lean](https://arxiv.org/abs/2605.23772) | 2026 | arXiv preprint |
| [LLM Code Smells: A Taxonomy and Detection Approach](https://arxiv.org/abs/2605.22976) | 2026 | Automated Software Engineering |
| [SWE-Mutation: Can LLMs Generate Reliable Test Suites in Software Engineering?](https://arxiv.org/abs/2605.22175) | 2026 | ACL 2026 Findings |
| [VeriScale: Adversarial Test-Suite Scaling for Verifiable Code Generation](https://arxiv.org/abs/2605.22368) | 2026 | arXiv preprint |
| [Agentic Model Checking](https://arxiv.org/abs/2605.21434) | 2026 | ICSE 2027 |
| [FuzzingBrain V2: A Multi-Agent LLM System for Automated Vulnerability Discovery and Reproduction](https://arxiv.org/abs/2605.21779) | 2026 | arXiv preprint |
| [Quality-Assured Fuzz Harness Generation via the Four Principles Framework](https://arxiv.org/abs/2605.21824) | 2026 | arXiv preprint |
| [MuMuTestUp: Mutation-based Multi-Agent Test Case Update](https://arxiv.org/abs/2605.19265) | 2026 | PACMSE |
| [Guiding LLM-based Loop Invariant Synthesis via Feedback on Local Reasoning Errors](https://arxiv.org/abs/2605.17914) | 2026 | TOPLAS |
| [Overeager Coding Agents: Measuring Out-of-Scope Actions on Benign Tasks](https://arxiv.org/abs/2605.18583) | 2026 | arXiv preprint |
| [Rethinking Code Review in the Age of AI: A Vision for Agentic Code Review](https://arxiv.org/abs/2605.17548) | 2026 | arXiv preprint |
| [The Range Shrinks, the Threat Remains: Re-evaluating LLM Package Hallucinations on the 2026 Frontier-Model Cohort](https://arxiv.org/abs/2605.17062) | 2026 | arXiv preprint |
| [Exploiting LLM Agent Supply Chains via Payload-less Skills](https://arxiv.org/abs/2605.14460) | 2026 | arXiv preprint |
| [FuzzAgent: Multi-Agent System for End-to-End Evolutionary Library Fuzzing](https://arxiv.org/abs/2605.14431) | 2026 | arXiv preprint |
| [PBT-Bench: Benchmarking AI Agents on Property-Based Testing](https://arxiv.org/abs/2605.15229) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [Bidirectional Empowerment of Metamorphic Testing and Large Language Models: A Systematic Survey](https://arxiv.org/abs/2605.13898) | 2026 | arXiv preprint |
| [Cochise: A Reference Harness for Autonomous Penetration Testing](https://arxiv.org/abs/2605.11671) | 2026 | ASE 2026 |
| [Agentic Fuzzing: Opportunities and Challenges](https://arxiv.org/abs/2605.10074) | 2026 | arXiv preprint |
| [Continuous Discovery of Vulnerabilities in LLM Serving Systems with Fuzzing](https://arxiv.org/abs/2605.11202) | 2026 | arXiv preprint |
| [CrackMeBench: Binary Reverse Engineering for Agents](https://arxiv.org/abs/2605.10597) | 2026 | arXiv preprint |
| [ExploitGym: Can AI Agents Turn Security Vulnerabilities into Real Attacks?](https://arxiv.org/abs/2605.11086) | 2026 | arXiv preprint |
| [Natural Language based Specification and Verification](https://arxiv.org/abs/2605.11315) | 2026 | arXiv preprint |
| [VeriContest: A Competitive-Programming Benchmark for Verifiable Code Generation](https://arxiv.org/abs/2605.08553) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [Breaking, Stale, or Missing? Benchmarking Coding Agents on Project-Level Test Evolution](https://arxiv.org/abs/2605.06125) | 2026 | arXiv preprint |
| [Correct Code, Vulnerable Dependencies: A Large Scale Measurement Study of LLM-Specified Library Versions](https://arxiv.org/abs/2605.06279) | 2026 | arXiv preprint |
| [Bridging Generation and Training: A Systematic Review of Quality Issues in LLMs for Code](https://arxiv.org/abs/2605.05267) | 2026 | arXiv preprint |
| [KVerus: Scalable and Resilient Formal Verification Proof Generation for Rust Code](https://arxiv.org/abs/2605.03822) | 2026 | ASE 2026 |
| [MOSAIC-Bench: Measuring Compositional Vulnerability Induction in Coding Agents](https://arxiv.org/abs/2605.03952) | 2026 | arXiv preprint |
| [POSTCONDBENCH: Benchmarking Correctness and Completeness in Formal Postcondition Inference](https://arxiv.org/abs/2605.03356) | 2026 | ACL 2026 Findings |
| [These Aren't the Reviews You're Looking For How Humans Review AI-Generated Pull Requests](https://arxiv.org/abs/2605.02273) | 2026 | EASE 2026 |
| [LiveFMBench: Unveiling the Power and Limits of Agentic Workflows in Specification Generation](https://arxiv.org/abs/2605.01394) | 2026 | arXiv preprint |
| [ClozeMaster: Fuzzing Rust Compiler by Harnessing LLMs for Infilling Masked Real Programs](https://arxiv.org/abs/2605.00413) | 2026 | ICSE 2025 Companion |
| [Interpretable Security Analysis of Agent Skills](https://arxiv.org/abs/2605.00314) | 2026 | ICSE 2027 |
| [How Code Representation Shapes False-Positive Dynamics in Cross-Language LLM Vulnerability Detection](https://arxiv.org/abs/2604.27714) | 2026 | arXiv preprint |
| [On the Footprints of Reviewer Bots Feedback on Agentic Pull Requests in OSS GitHub Repositories](https://arxiv.org/abs/2604.24450) | 2026 | MSR 2026 |
| [Understanding the Limits of Automated Evaluation for Code Review Bots in Practice](https://arxiv.org/abs/2604.24525) | 2026 | EASE 2026 |
| [Uncovering Business Logic Bugs via Semantics-Driven Unit Test Generation](https://arxiv.org/abs/2604.23509) | 2026 | ISSTA 2026 |
| [Call-Chain-Aware LLM-Based Test Generation for Java Projects](https://arxiv.org/abs/2604.22046) | 2026 | arXiv preprint |
| [Generalizing Test Cases for Comprehensive Test Scenario Coverage](https://arxiv.org/abs/2604.21771) | 2026 | FSE 2026 |
| [Strategic Heterogeneous Multi-Agent Architecture for Cost-Effective Code Vulnerability Detection](https://arxiv.org/abs/2604.21282) | 2026 | AAMAS 2026 Workshop: Software Engineering |
| [Shift-Up: A Framework for Software Engineering Guardrails in AI-native Software Development -- Initial Findings](https://arxiv.org/abs/2604.20436) | 2026 | VibeX 2026 Workshop |
| [CASCADE: Detecting Inconsistencies between Code and Documentation with Automatic Test Generation](https://arxiv.org/abs/2604.19400) | 2026 | FSE 2026 |
| [Do Agents Dream of Root Shells? Partial-Credit Evaluation of LLM Agents in Capture the Flag Challenges](https://arxiv.org/abs/2604.19354) | 2026 | AIware 2026 Benchmark and Dataset Track |
| [Improving LLM-Driven Test Generation by Learning from Mocking Information](https://arxiv.org/abs/2604.19315) | 2026 | ICST 2026 Workshop: AIST |
| [Certified Program Synthesis with a Multi-Modal Verifier](https://arxiv.org/abs/2604.16584) | 2026 | ASE 2026 |
| [CodeSpecBench: Benchmarking LLMs for Executable Behavioral Specification Generation](https://arxiv.org/abs/2604.12268) | 2026 | EACL 2027 Findings |
| [AnyPoC: Universal Proof-of-Concept Test Generation for Scalable LLM-Based Bug Detection](https://arxiv.org/abs/2604.11950) | 2026 | arXiv preprint |
| [Intent-aligned Formal Specification Synthesis via Traceable Refinement](https://arxiv.org/abs/2604.10392) | 2026 | arXiv preprint |
| [An Empirical Analysis of Static Analysis Methods for Detection and Mitigation of Code Library Hallucinations](https://arxiv.org/abs/2604.07755) | 2026 | TMLR |
| [Bigger Isn't Always Better: A Comparative Evaluation of LLMs for Automated Code Review](https://arxiv.org/abs/2606.15689) | 2026 | arXiv preprint |
| [Program Analysis Guided LLM Agent for Proof-of-Concept Generation](https://arxiv.org/abs/2604.07624) | 2026 | PACMSE |
| [Guiding Symbolic Execution with Static Analysis and LLMs for Vulnerability Discovery](https://arxiv.org/abs/2604.06506) | 2026 | arXiv preprint |
| [A Multi-Agent Framework for Automated Exploit Generation with Constraint-Guided Comprehension and Reflection](https://arxiv.org/abs/2604.05130) | 2026 | ICPC 2026 |
| [AutoReSpec: A Framework for Generating Specification using Large Language Models](https://arxiv.org/abs/2604.03758) | 2026 | arXiv preprint |
| [Measuring the Permission Gate: A Stress-Test Evaluation of Claude Code's Auto Mode](https://arxiv.org/abs/2604.04978) | 2026 | arXiv preprint |
| [From Industry Claims to Empirical Reality: An Empirical Study of Code Review Agents in Pull Requests](https://arxiv.org/abs/2604.03196) | 2026 | MSR 2026 |
| [From Component Manipulation to System Compromise: Understanding and Detecting Malicious MCP Servers](https://arxiv.org/abs/2604.01905) | 2026 | arXiv preprint |
| [Probe to Generate: Program Variant-Guided Test Augmentation for Repository-Level Repair Benchmarks](https://arxiv.org/abs/2604.01518) | 2026 | ASE 2026 |
| [TestDecision: Sequential Test Suite Generation via Greedy Optimization and Reinforcement Learning](https://arxiv.org/abs/2604.01799) | 2026 | PACMSE |
| [Fuzzing with Agents? Generators Are All You Need](https://arxiv.org/abs/2604.01442) | 2026 | arXiv preprint |
| [Spec-Harness: Assessing and Guiding LLM-Synthesized Formal Specifications Beyond Verifiability](https://arxiv.org/abs/2604.00280) | 2026 | arXiv preprint |
| [Needle in the Repo: A Benchmark for Maintainability in AI-Generated Repository Edits](https://arxiv.org/abs/2603.27745) | 2026 | ASE 2026 |
| ["An Endless Stream of AI Slop": How Developers Discuss the Burden of AI-Assisted Software Development](https://arxiv.org/abs/2603.27249) | 2026 | IEEE Software |
| [MalSkills: Detecting Malicious Skills in the Agentic Supply Chain via Neuro-symbolic Reasoning](https://arxiv.org/abs/2603.27204) | 2026 | ASE 2026 |
| [SWE-PRBench: Benchmarking AI Code Review Quality Against Pull Request Feedback](https://arxiv.org/abs/2603.26130) | 2026 | arXiv preprint |
| [ExVerus: Verus Proof Repair via Counterexample Reasoning](https://arxiv.org/abs/2603.25810) | 2026 | arXiv preprint |
| [The Specification as Quality Gate: Three Hypotheses on AI-Assisted Code Review](https://arxiv.org/abs/2603.25773) | 2026 | arXiv preprint |
| [Boosting LLMs for Mutation Generation](https://arxiv.org/abs/2603.24560) | 2026 | FSE 2026 |
| [SlopCodeBench: Benchmarking How Coding Agents Degrade Over Long-Horizon Iterative Tasks](https://arxiv.org/abs/2603.24755) | 2026 | arXiv preprint |
| [Code Review Agent Benchmark](https://arxiv.org/abs/2603.23448) | 2026 | arXiv preprint |
| [Evaluating LLM-Based Test Generation Under Atomic Code Changes](https://arxiv.org/abs/2603.23443) | 2026 | SANER 2027 |
| [Are AI-assisted Development Tools Immune to Prompt Injection?](https://arxiv.org/abs/2603.21642) | 2026 | arXiv preprint |
| [From Technical Debt to Cognitive and Intent Debt: Rethinking Software Health in the Age of AI](https://arxiv.org/abs/2603.22106) | 2026 | Queue |
| [SkillProbe: Security Auditing for Emerging Agent Skill Marketplaces via Multi-Agent Collaboration](https://arxiv.org/abs/2603.21019) | 2026 | arXiv preprint |
| [When AI Agrees Too Much: Manipulating Automated Code Review via Bias Injection](https://arxiv.org/abs/2603.18740) | 2026 | ICSE 2027 |
| [Goedel-Code-Prover: Hierarchical Proof Search for Open State-of-the-Art Code Verification](https://arxiv.org/abs/2603.19329) | 2026 | COLM 2026 |
| [TDAD: Test-Driven Agentic Development - Reducing Code Regressions in AI Coding Agents via Graph-Based Impact Analysis](https://arxiv.org/abs/2603.17973) | 2026 | arXiv preprint |
| [RepoReviewer: A Local-First Multi-Agent Architecture for Repository-Level Code Review](https://arxiv.org/abs/2603.16107) | 2026 | arXiv preprint |
| [Human-AI Synergy in Agentic Code Review](https://arxiv.org/abs/2603.15911) | 2026 | arXiv preprint |
| [Testing with AI Agents: An Empirical Study of Test Generation Frequency, Quality, and Coverage](https://arxiv.org/abs/2603.13724) | 2026 | MSR 2026 |
| [Human in the Loop for Fuzz Testing: Literature Review and the Road Ahead](https://arxiv.org/abs/2603.13411) | 2026 | arXiv preprint |
| [CR-Bench: Evaluating the Real-World Utility of AI Code Review Agents](https://arxiv.org/abs/2603.11078) | 2026 | arXiv preprint |
| [Coverage-Guided Multi-Agent Harness Generation for Java Library Fuzzing](https://arxiv.org/abs/2603.08616) | 2026 | ICSE 2026 Workshop: SBFT |
| [Are LLMs Reliable Code Reviewers? Systematic Overcorrection in Requirement Conformance Judgement](https://arxiv.org/abs/2603.00539) | 2026 | Automated Software Engineering |
| [ContextCov: Deriving and Enforcing Executable Constraints from Agent Instruction Files](https://arxiv.org/abs/2603.00822) | 2026 | arXiv preprint |
| [SWE-ABS: Adversarial Benchmark Strengthening Exposes Inflated Success Rates on Test-based Benchmark](https://arxiv.org/abs/2603.00520) | 2026 | arXiv preprint |
| [Enhancing LLM-Based Test Generation by Eliminating Covered Code](https://arxiv.org/abs/2602.21997) | 2026 | arXiv preprint |
| [VeriSoftBench: Repository-Scale Formal Verification Benchmarks for Lean](https://arxiv.org/abs/2602.18307) | 2026 | COLM 2026 |
| [What Makes a Good LLM Agent for Real-world Penetration Testing?](https://arxiv.org/abs/2602.17622) | 2026 | arXiv preprint |
| [SPARC: Scenario Planning and Reasoning for Automated C Unit Test Generation](https://arxiv.org/abs/2602.16671) | 2026 | arXiv preprint |
| [SecCodeBench-V2 Technical Report](https://arxiv.org/abs/2602.15485) | 2026 | arXiv preprint |
| [From SFT to RL: Demystifying the Post-Training Pipeline for LLM-based Vulnerability Detection](https://arxiv.org/abs/2602.14012) | 2026 | arXiv preprint |
| [A Survey of Code Review Benchmarks and Evaluation Practices in Pre-LLM and LLM Era](https://arxiv.org/abs/2602.13377) | 2026 | Empirical Software Engineering (EMSE) |
| [Unsafer in Many Turns: Benchmarking and Defending Multi-Turn Safety Risks in Tool-Using Agents](https://arxiv.org/abs/2602.13379) | 2026 | arXiv preprint |
| [Automated Test Suite Enhancement Using Large Language Models with Few-shot Prompting](https://arxiv.org/abs/2602.12256) | 2026 | ICPC 2026 |
| [Consistency Meets Verification: Enhancing Test Generation Quality in Large Language Models Without Ground-Truth Solutions](https://arxiv.org/abs/2602.10522) | 2026 | ICST 2026 |
| [Following Dragons: Code Review-Guided Fuzzing](https://arxiv.org/abs/2602.10487) | 2026 | arXiv preprint |
| [TestExplora: Benchmarking LLMs for Proactive Bug Discovery via Repository-Level Test Generation](https://arxiv.org/abs/2602.10471) | 2026 | arXiv preprint |
| [AlgoVeri: An Aligned Benchmark for Verified Code Generation on Classical Algorithms](https://arxiv.org/abs/2602.09464) | 2026 | ICML 2026 |
| [Test vs Mutant: Adversarial LLM Agents for Robust Unit Test Generation](https://arxiv.org/abs/2602.08146) | 2026 | ISSTA 2026 |
| [A Dual-Loop Agent Framework for Automated Vulnerability Reproduction](https://arxiv.org/abs/2602.05721) | 2026 | arXiv preprint |
| [Can We Classify Flaky Tests Using Only Test Code? An LLM-Based Empirical Study](https://arxiv.org/abs/2602.05465) | 2026 | SANER 2026 |
| [Capture the Flags: Family-Based Evaluation of Agentic LLMs via Semantics-Preserving Transformations](https://arxiv.org/abs/2602.05523) | 2026 | arXiv preprint |
| [PoC-Gym: Towards More Reliable LLM-Assisted Proof-of-Concept Exploit Generation](https://arxiv.org/abs/2602.04165) | 2026 | arXiv preprint |
| [Just-in-Time Catching Test Generation at Meta](https://arxiv.org/abs/2601.22832) | 2026 | FSE 2026 Industry Track |
| [AACR-Bench: Evaluating Automatic Code Review with Holistic Repository-Level Context](https://arxiv.org/abs/2601.19494) | 2026 | arXiv preprint |
| [AgenticSCR: An Autonomous Agentic Secure Code Review for Immature Vulnerabilities Detection](https://arxiv.org/abs/2601.19138) | 2026 | ASE 2026 Industry Track |
| [Beyond Bug Fixes: An Empirical Investigation of Post-Merge Code Quality Issues in Agent-Generated Pull Requests](https://arxiv.org/abs/2601.20109) | 2026 | MSR 2026 |
| [HalluJudge: A Reference-Free Hallucination Detection for Context Misalignment in Code Review Automation](https://arxiv.org/abs/2601.19072) | 2026 | FSE 2026 Industry Track |
| [LLM-based Vulnerability Detection at Project Scale: An Empirical Study](https://arxiv.org/abs/2601.19239) | 2026 | TSE |
| [A Survey on Large Language Model Impact on Software Evolvability and Maintainability: the Good, the Bad, the Ugly, and the Remedy](https://arxiv.org/abs/2601.20879) | 2026 | arXiv preprint |
| [Neural Theorem Proving for Verification Conditions: A Real-World Benchmark](https://arxiv.org/abs/2601.18944) | 2026 | ICLR 2026 |
| [Reducing False Positives in Static Bug Detection with LLMs: An Empirical Study in Industry](https://arxiv.org/abs/2601.18844) | 2026 | ICSE 2026 SEIP |
| [TAM-Eval: Evaluating LLMs for Automated Unit Test Maintenance](https://arxiv.org/abs/2601.18241) | 2026 | SANER 2026 Workshop: VST |
| [From Transactions to Exploits: Automated PoC Synthesis for Real-World DeFi Attacks](https://arxiv.org/abs/2601.16681) | 2026 | arXiv preprint |
| [Automatic Generation of Formal Specification and Verification Annotations Using LLMs and Test Oracles](https://arxiv.org/abs/2601.12845) | 2026 | COLM 2026 |
| [Change And Cover: Last-Mile, Pull Request-Based Regression Test Augmentation](https://arxiv.org/abs/2601.10942) | 2026 | ICSE 2026 Companion |
| [Multi-Agent Taint Specification Extraction for Vulnerability Detection](https://arxiv.org/abs/2601.10865) | 2026 | arXiv preprint |
| [Beyond Strict Rules: Assessing the Effectiveness of Large Language Models for Code Smell Detection](https://arxiv.org/abs/2601.09873) | 2026 | arXiv preprint |
| [How well LLM-based test generation techniques perform with newer LLM versions?](https://arxiv.org/abs/2601.09695) | 2026 | ICST 2026 |
| [On the Flakiness of LLM-Generated Tests for Industrial and Open-Source Database Management Systems](https://arxiv.org/abs/2601.08998) | 2026 | ICSE 2026 SEIP |
| ["TODO: Fix the Mess Gemini Created": Towards Understanding GenAI-Induced Self-Admitted Technical Debt](https://arxiv.org/abs/2601.07786) | 2026 | TechDebt 2026 |
| [PenForge: On-the-Fly Expert Agent Construction for Automated Penetration Testing](https://arxiv.org/abs/2601.06910) | 2026 | ICSE 2026 Companion |
| [Fixturize: Bridging the Fixture Gap in Test Generation](https://arxiv.org/abs/2601.06615) | 2026 | arXiv preprint |
| [LIDL: LLM Integration Defect Localization via Knowledge Graph-Enhanced Multi-Agent Analysis](https://arxiv.org/abs/2601.05539) | 2026 | arXiv preprint |
| [Understanding LLM-Driven Test Oracle Generation](https://arxiv.org/abs/2601.05542) | 2026 | AIware 2025 |
| [DafnyPro: LLM-Assisted Automated Verification for Dafny Programs](https://arxiv.org/abs/2601.05385) | 2026 | arXiv preprint |
| [Sphinx: Benchmarking and Modeling for LLM-Driven Pull Request Review](https://arxiv.org/abs/2601.04252) | 2026 | arXiv preprint |
| [RovoDev Code Reviewer: A Large-Scale Online Evaluation of LLM-based Code Review Automation at Atlassian](https://arxiv.org/abs/2601.01129) | 2026 | ICSE 2026 SEIP |
| [An Empirical Evaluation of LLM-Based Approaches for Code Vulnerability Detection: RAG, SFT, and Dual-Agent Systems](https://arxiv.org/abs/2601.00254) | 2026 | CASCON 2025 |
| [A Tale of 1001 LoC: Potential Runtime Error-Guided Specification Synthesis for Verifying Large-Scale Programs](https://arxiv.org/abs/2512.24594) | 2025 | OOPSLA 2026 |
| [BALI: Branch-Aware Loop Invariant Inference with Large Language Models](https://arxiv.org/abs/2601.00882) | 2025 | AAAI 2026 Bridge Program: B10 |
| [AI-Generated Code Is Not Reproducible (Yet): An Empirical Study of Dependency Gaps in LLM-Based Coding Agents](https://arxiv.org/abs/2512.22387) | 2025 | arXiv preprint |
| [Fuzzwise: Intelligent Initial Corpus Generation for Fuzzing](https://arxiv.org/abs/2512.21440) | 2025 | arXiv preprint |
| [VeruSAGE-Bench: A Benchmark Suite for Rust System Verification](https://arxiv.org/abs/2512.18436) | 2025 | NeurIPS 2026 Evaluations and Datasets |
| [Bridging Natural Language and Formal Specification--Automated Translation of Software Requirements to LTL via Hierarchical Semantics Decomposition Using LLMs](https://arxiv.org/abs/2512.17334) | 2025 | ASE 2025 |
| [SGCR: A Specification-Grounded Framework for Trustworthy LLM Code Review](https://arxiv.org/abs/2512.17540) | 2025 | ASE 2025 |
| [A Neurosymbolic Approach to Loop Invariant Generation via Weakest Precondition Reasoning](https://arxiv.org/abs/2512.15816) | 2025 | arXiv preprint |
| [On Assessing the Relevance of Code Reviews Authored by Generative Models](https://arxiv.org/abs/2512.15466) | 2025 | arXiv preprint |
| [PentestEval: Benchmarking LLM-based Penetration Testing with Modular and Stage-Level Design](https://arxiv.org/abs/2512.14233) | 2025 | IEEE TIFS |
| [ATLAS: Automated Toolkit for Large-Scale Verified Code Synthesis](https://arxiv.org/abs/2512.10173) | 2025 | arXiv preprint |
| [Towards Language Model Guided TLA+ Proof Automation](https://arxiv.org/abs/2512.09758) | 2025 | arXiv preprint |
| [A Survey of Bugs in AI-Generated Code](https://arxiv.org/abs/2512.05239) | 2025 | arXiv preprint |
| [PBFuzz: Agentic Directed Fuzzing for PoV Generation](https://arxiv.org/abs/2512.04611) | 2025 | CCS 2026 |
| [Understanding Gaps in LLM Pipelines Towards Scalable Fuzzing Harness Generation: An Empirical Study and Enhancement](https://arxiv.org/abs/2512.03420) | 2025 | arXiv preprint |
| [Is Vibe Coding Safe? Benchmarking Vulnerability of Agent-Generated Code in Real-World Tasks](https://arxiv.org/abs/2512.03262) | 2025 | ICML 2026 |
| [LAURA: Enhancing Code Review Generation with Context-Enriched Retrieval-Augmented LLM](https://arxiv.org/abs/2512.01356) | 2025 | ASE 2025 |
| [Large Language Models for Unit Test Generation: Achievements, Challenges, and Opportunities](https://arxiv.org/abs/2511.21382) | 2025 | arXiv preprint |
| [Can LLMs Recover Program Semantics? A Systematic Evaluation with Symbolic Execution](https://arxiv.org/abs/2511.19130) | 2025 | arXiv preprint |
| [Agentic Verification of Software Systems](https://arxiv.org/abs/2511.17330) | 2025 | FSE 2026 |
| [FlakyGuard: Automatically Fixing Flaky Tests at Industry Scale](https://arxiv.org/abs/2511.14002) | 2025 | ASE 2025 |
| [Knowledge Matters: Injecting Project and Testing Knowledge into LLM-based Unit Test Generation](https://arxiv.org/abs/2511.14224) | 2025 | ICSE 2026 Companion |
| [SmartPoC: Generating Executable and Validated PoCs for Smart Contract Bug Reports](https://arxiv.org/abs/2511.12993) | 2025 | ASE 2026 |
| [Can Large Language Models Simulate Symbolic Execution Output Like KLEE?](https://arxiv.org/abs/2511.08530) | 2025 | arXiv preprint |
| [QLCoder: A Query Synthesizer For Static Analysis of Security Vulnerabilities](https://arxiv.org/abs/2511.08462) | 2025 | ICLR 2026 |
| [Benchmarking LLMs for Fine-Grained Code Review with Enriched Context in Practice](https://arxiv.org/abs/2511.07017) | 2025 | FSE 2026 |
| [LLM For Loop Invariant Generation and Fixing: How Far Are We?](https://arxiv.org/abs/2511.06552) | 2025 | arXiv preprint |
| [When More Retrieval Hurts: Retrieval-Augmented Code Review Generation](https://arxiv.org/abs/2511.05302) | 2025 | IJCNN 2026 |
| [VulInstruct: Teaching LLMs Root-Cause Reasoning for Vulnerability Detection via Security Specifications](https://arxiv.org/abs/2511.04014) | 2025 | FSE 2026 |
| [A Systematic Literature Review of Code Hallucinations in LLMs: Characterization, Mitigation Methods, Challenges, and Future Directions for Reliable AI](https://arxiv.org/abs/2511.00776) | 2025 | arXiv preprint |
| [Issue-Oriented Agent-Based Framework for Automated Review Comment Generation](https://arxiv.org/abs/2511.00517) | 2025 | TOSEM |
| [DAISY: Fault-Guided Assertion Inference for Dafny](https://arxiv.org/abs/2511.00125) | 2025 | ICTAI 2026 |
| [Nexus: Execution-Grounded Multi-Agent Test Oracle Synthesis](https://arxiv.org/abs/2510.26423) | 2025 | arXiv preprint |
| [SecureReviewer: Enhancing Large Language Models for Secure Code Review through Secure-aware Fine-tuning](https://arxiv.org/abs/2510.26457) | 2025 | ICSE 2026 Companion |
| [Understanding the Characteristics of LLM-Generated Property-Based Tests in Exploring Edge Cases](https://arxiv.org/abs/2510.25297) | 2025 | AIware 2025 |
| [VeriStruct: AI-assisted Automated Verification of Data-Structure Modules in Verus](https://arxiv.org/abs/2510.25015) | 2025 | arXiv preprint |
| [Validating Formal Specifications with LLM-generated Test Cases](https://arxiv.org/abs/2510.23350) | 2025 | arXiv preprint |
| [LSPRAG: LSP-Guided RAG for Language-Agnostic Real-Time Unit Test Generation](https://arxiv.org/abs/2510.22210) | 2025 | ICSE 2026 Companion |
| [Can Old Tests Do New Tricks for Resolving SWE Issues?](https://arxiv.org/abs/2510.18270) | 2025 | FSE 2026 |
| [E-Test: E'er-Improving Test Suites](https://arxiv.org/abs/2510.19860) | 2025 | ICSE 2026 Companion |
| [Caruca: Effective and Efficient Specification Mining for Opaque Software Components](https://arxiv.org/abs/2510.14279) | 2025 | arXiv preprint |
| [LLM Agents for Automated Web Vulnerability Reproduction: Are We There Yet?](https://arxiv.org/abs/2510.14700) | 2025 | arXiv preprint |
| [Beyond Postconditions: Can Large Language Models infer Formal Contracts for Automatic Software Verification?](https://arxiv.org/abs/2510.12702) | 2025 | arXiv preprint |
| [iCodeReviewer: Improving Secure Code Review with Mixture of Prompts](https://arxiv.org/abs/2510.12186) | 2025 | ASE 2025 |
| [A Systematic Study on Generating Web Vulnerability Proof-of-Concepts Using Large Language Models](https://arxiv.org/abs/2510.10148) | 2025 | arXiv preprint |
| [Grounded AI for Code Review: Resource-Efficient Large-Model Serving in Enterprise Pipelines](https://arxiv.org/abs/2510.10290) | 2025 | arXiv preprint |
| [Agentic Property-Based Testing: Finding Bugs Across the Python Ecosystem](https://arxiv.org/abs/2510.09907) | 2025 | NeurIPS 2025 Workshop: Deep Learning for Code |
| [VeriEquivBench: An Equivalence Score for Ground-Truth-Free Evaluation of Formally Verifiable Code](https://arxiv.org/abs/2510.06296) | 2025 | ICLR 2026 |
| [FalseCrashReducer: Mitigating False Positive Crashes in OSS-Fuzz-Gen Using Agentic AI](https://arxiv.org/abs/2510.02185) | 2025 | arXiv preprint |
| [RedCodeAgent: Automatic Red-teaming Agent against Diverse Code Agents](https://arxiv.org/abs/2510.02609) | 2025 | ICLR 2026 |
| [Vibe Coding in Practice: Motivations, Challenges, and a Future Outlook -- a Grey Literature Review](https://arxiv.org/abs/2510.00328) | 2025 | arXiv preprint |
| [DiffuTester: Accelerating Unit Test Generation for Diffusion LLMs via Mining Structural Pattern](https://arxiv.org/abs/2509.24975) | 2025 | EMNLP 2026 |
| [Large Language Models for Software Testing: A Research Roadmap](https://arxiv.org/abs/2509.25043) | 2025 | arXiv preprint |
| [Unit Test Update through LLM-Driven Context Collection and Error-Type-Aware Refinement](https://arxiv.org/abs/2509.24419) | 2025 | ASE 2025 |
| [Navigating the Labyrinth: Path-Sensitive Unit Test Generation with Large Language Models](https://arxiv.org/abs/2509.23812) | 2025 | ASE 2025 |
| [PAT-Agent: Autoformalization for Model Checking](https://arxiv.org/abs/2509.23675) | 2025 | ASE 2025 |
| ["Your AI, My Shell": Demystifying Prompt Injection Attacks on Agentic AI Coding Editors](https://arxiv.org/abs/2509.22040) | 2025 | arXiv preprint |
| [A benchmark for vericoding: formally verified program synthesis](https://arxiv.org/abs/2509.22908) | 2025 | arXiv preprint |
| [SecureVibeBench: Benchmarking Secure Vibe Coding of AI Agents via Reconstructing Vulnerability-Introducing Scenarios](https://arxiv.org/abs/2509.22097) | 2025 | ACL 2026 |
| [Quokka: Accelerating Program Verification with LLMs via Invariant Synthesis](https://arxiv.org/abs/2509.21629) | 2025 | arXiv preprint |
| [R1-Fuzz: Specializing Language Models for Textual Fuzzing via Reinforcement Learning](https://arxiv.org/abs/2509.20384) | 2025 | IEEE S&amp;P 2026 |
| [CodeFuse-CR-Bench: A Comprehensiveness-aware Benchmark for End-to-End Code Review Evaluation in Python Projects](https://arxiv.org/abs/2509.14856) | 2025 | arXiv preprint |
| [GitHub's Copilot Code Review: Can AI Spot Security Flaws Before You Commit?](https://arxiv.org/abs/2509.13650) | 2025 | arXiv preprint |
| [Code Review Without Borders: Evaluating Synthetic vs. Real Data for Review Recommendation](https://arxiv.org/abs/2509.04810) | 2025 | arXiv preprint |
| [Comparative Evaluation of Large Language Models for Test-Skeleton Generation](https://arxiv.org/abs/2509.04644) | 2025 | FIE 2025 |
| [Automated Generation of Issue-Reproducing Tests by Combining LLMs and Search-Based Testing](https://arxiv.org/abs/2509.01616) | 2025 | ASE 2025 |
| [SWR-Bench: Assessing LLM Performance in Real-World Code Review Comment Generation](https://arxiv.org/abs/2509.01494) | 2025 | PACMSE |
| [Human-Written vs. AI-Generated Code: A Large-Scale Study of Defects, Vulnerabilities, and Complexity](https://arxiv.org/abs/2508.21634) | 2025 | ISSRE 2025 |
| [Once4All: Skeleton-Guided SMT Solver Fuzzing with LLM-Synthesized Generators](https://arxiv.org/abs/2508.20340) | 2025 | ASPLOS 2026 |
| [A Case Study on the Effectiveness of LLMs in Verification with Proof Assistants](https://arxiv.org/abs/2508.18587) | 2025 | LMPL 2025 |
| [Does AI Code Review Lead to Code Changes? A Case Study of GitHub Actions](https://arxiv.org/abs/2508.18771) | 2025 | TSE |
| [A.S.E: A Repository-Level Benchmark for Evaluating Security in AI-Generated Code](https://arxiv.org/abs/2508.18106) | 2025 | ACL 2026 Findings |
| [Training Language Model Agents to Find Vulnerabilities with CTF-Dojo](https://arxiv.org/abs/2508.18370) | 2025 | arXiv preprint |
| [Defects4Log: Benchmarking LLMs for Logging Code Defect Detection and Reasoning](https://arxiv.org/abs/2508.11305) | 2025 | ASE 2025 |
| [The Impact of Large Language Models (LLMs) on Code Review Process](https://arxiv.org/abs/2508.11034) | 2025 | arXiv preprint |
| [PyVeritas: On Verifying Python via LLM-Based Transpilation and Bounded Model Checking for C](https://arxiv.org/abs/2508.08171) | 2025 | arXiv preprint |
| [Heterogeneous Prompting and Execution Feedback for SWE Issue Test Generation and Selection](https://arxiv.org/abs/2508.06365) | 2025 | ICSE 2026 Companion |
| [ReFuzzer: Feedback-Driven Approach to Enhance Validity of LLM-Generated Test Programs](https://arxiv.org/abs/2508.03603) | 2025 | arXiv preprint |
| [LLM-Assisted Model-Based Fuzzing of Protocol Implementations](https://arxiv.org/abs/2508.01750) | 2025 | arXiv preprint |
| [TestWeaver: Execution-aware, Feedback-driven Regression Testing Generation with Large Language Models](https://arxiv.org/abs/2508.01255) | 2025 | ICSE 2026 Companion |
| [Benchmarking LLMs for Unit Test Generation from Real-World Functions](https://arxiv.org/abs/2508.00408) | 2025 | TOSEM |
| [Loop Invariant Generation: A Hybrid Framework of Reasoning optimised LLMs and SMT Solvers](https://arxiv.org/abs/2508.00419) | 2025 | AIware 2025 |
| [A Systematic Literature Review on Detecting Software Vulnerabilities with Large Language Models](https://arxiv.org/abs/2507.22659) | 2025 | arXiv preprint |
| [Generating Project-Specific Test Cases with Requirement Validation Intention](https://arxiv.org/abs/2507.20619) | 2025 | ISSTA 2026 |
| [Automated Code Review Using Large Language Models at Ericsson: An Experience Report](https://arxiv.org/abs/2507.19115) | 2025 | ICSME 2025 |
| [Fine-Tuning Multilingual Language Models for Code Review: An Empirical Study on Industrial C# Projects](https://arxiv.org/abs/2507.19271) | 2025 | arXiv preprint |
| [Mut4All: Fuzzing Compilers via LLM-Synthesized Mutators Learned from Bug Reports](https://arxiv.org/abs/2507.19275) | 2025 | arXiv preprint |
| [Automated Code Review Using Large Language Models with Symbolic Reasoning](https://arxiv.org/abs/2507.18476) | 2025 | ISAS 2025 |
| [YATE: The Role of Test Repair in LLM-Based Unit Test Generation](https://arxiv.org/abs/2507.18316) | 2025 | arXiv preprint |
| [AssertFlip: Reproducing Bugs via Inversion of LLM-Generated Passing Tests](https://arxiv.org/abs/2507.17542) | 2025 | ICSE 2026 Companion |
| [Seed&amp;Steer: Guiding Large Language Models with Compilable Prefix and Branch Signals for Unit Test Generation](https://arxiv.org/abs/2507.17271) | 2025 | arXiv preprint |
| [LibLMFuzz: LLM-Augmented Fuzz Target Generation for Black-box Libraries](https://arxiv.org/abs/2507.15058) | 2025 | IEEE CARS 2025 |
| [Impact of Code Context and Prompting Strategies on Automated Unit Test Generation with Modern General-Purpose Large Language Models](https://arxiv.org/abs/2507.14256) | 2025 | JSS |
| [AI-Assisted Fixes to Code Review Comments at Scale](https://arxiv.org/abs/2507.13499) | 2025 | FSE 2026 |
| [Towards Formal Verification of LLM-Generated Code from Natural Language Prompts](https://arxiv.org/abs/2507.13290) | 2025 | arXiv preprint |
| [LLAMA: Multi-Feedback Smart Contract Fuzzing Framework with LLM-Guided Seed Generation](https://arxiv.org/abs/2507.12084) | 2025 | IEEE TIFS |
| [SpecProbe: Probing Intent-Implementation Misalignments with Generated Executable Postconditions](https://arxiv.org/abs/2507.10182) | 2025 | arXiv preprint |
| [Supporting Software Formal Verification with Large Language Models: An Experimental Study](https://arxiv.org/abs/2507.04857) | 2025 | IEEE RE 2025 |
| [Specification-Guided Repair of Arithmetic Errors in Dafny Programs using LLMs](https://arxiv.org/abs/2507.03659) | 2025 | arXiv preprint |
| [CoRe: Benchmarking LLMs Code Reasoning Capabilities through Static Analysis Tasks](https://arxiv.org/abs/2507.05269) | 2025 | NeurIPS 2025 Datasets and Benchmarks |
| [Fuzzing: Randomness? Reasoning! Efficient Directed Fuzzing via Large Language Models](https://arxiv.org/abs/2507.22065) | 2025 | arXiv preprint |
| [PALM: Path-aware LLM-based Test Generation with Comprehension](https://arxiv.org/abs/2506.19287) | 2025 | arXiv preprint |
| [May the Feedback Be with You! Unlocking the Power of Feedback-Driven Deep Learning Framework Fuzzing via LLMs](https://arxiv.org/abs/2506.17642) | 2025 | arXiv preprint |
| [deepSURF: Detecting Memory Safety Vulnerabilities in Rust Through Fuzzing LLM-Augmented Harnesses](https://arxiv.org/abs/2506.15648) | 2025 | IEEE S&amp;P 2026 |
| [Large Language Models for Unit Testing: A Systematic Literature Review](https://arxiv.org/abs/2506.15227) | 2025 | arXiv preprint |
| [A Short Survey on Formalising Software Requirements using Large Language Models](https://arxiv.org/abs/2506.11874) | 2025 | arXiv preprint |
| [Can LLMs Generate High-Quality Test Cases for Algorithm Problems? TestCase-Eval: A Systematic Evaluation of Fault Coverage and Exposure](https://arxiv.org/abs/2506.12278) | 2025 | ACL 2025 |
| [Leveraging GPT-4 for Vulnerability-Witnessing Unit Test Generation](https://arxiv.org/abs/2506.11559) | 2025 | EASE 2025 |
| [Retrieval-Augmented Code Review Comment Generation](https://arxiv.org/abs/2506.11591) | 2025 | arXiv preprint |
| [ELFuzz: Efficient Input Generation via LLM-driven Synthesis Over Fuzzer Space](https://arxiv.org/abs/2506.10323) | 2025 | USENIX Security 2025 |
| [Integrating Symbolic Execution with LLMs for Automated Generation of Program Specifications](https://arxiv.org/abs/2506.09550) | 2025 | arXiv preprint |
| [PALM: Synergizing Program Analysis and LLMs to Enhance Rust Unit Test Coverage](https://arxiv.org/abs/2506.09002) | 2025 | ASE 2025 |
| [UTBoost: Rigorous Evaluation of Coding Agents on SWE-Bench](https://arxiv.org/abs/2506.09289) | 2025 | ACL 2025 |
| [Worst-Case Symbolic Constraints Analysis and Generalisation with Large Language Models](https://arxiv.org/abs/2506.08171) | 2025 | arXiv preprint |
| [Can LLMs Generate Reliable Test Case Generators? A Study on Competition-Level Programming Problems](https://arxiv.org/abs/2506.06821) | 2025 | arXiv preprint |
| [PoCGen: Generating Proof-of-Concept Exploits for Vulnerabilities in Npm Packages](https://arxiv.org/abs/2506.04962) | 2025 | PACMSE |
| [Leveraging Reward Models for Guiding Code Review Comment Generation](https://arxiv.org/abs/2506.04464) | 2025 | arXiv preprint |
| [CyberGym: Evaluating AI Agents' Real-World Cybersecurity Capabilities at Scale](https://arxiv.org/abs/2506.02548) | 2025 | ICLR 2026 |
| [Mutation-Guided Unit Test Generation with a Large Language Model](https://arxiv.org/abs/2506.02954) | 2025 | TSE |
| [RFCAudit: An LLM Agent for Functional Bug Detection in Network Protocols](https://arxiv.org/abs/2506.00714) | 2025 | ASE 2025 |
| [Autoformalization in the Era of Large Language Models: A Survey](https://arxiv.org/abs/2505.23486) | 2025 | arXiv preprint |
| [VERINA: Benchmarking Verifiable Code Generation](https://arxiv.org/abs/2505.23135) | 2025 | ICLR 2026 |
| [Evaluating Large Language Models for Code Review](https://arxiv.org/abs/2505.20206) | 2025 | arXiv preprint |
| [Search-Based Software Engineering and AI Foundation Models: Current Landscape and Future Roadmap](https://arxiv.org/abs/2505.19625) | 2025 | JSS |
| [VerifyThisBench: Joint Evaluation of Code, Specifications, and Proofs](https://arxiv.org/abs/2505.19271) | 2025 | NeurIPS 2026 Evaluations and Datasets |
| [Towards Practical Defect-Focused Automated Code Review](https://arxiv.org/abs/2505.17928) | 2025 | ICML 2025 |
| [CLEVER: A Curated Benchmark for Formally Verified Code Generation](https://arxiv.org/abs/2505.13938) | 2025 | NeurIPS 2025 |
| [Do Code LLMs Do Static Analysis?](https://arxiv.org/abs/2505.12118) | 2025 | EMSE |
| [ICVul: A Well-labeled C/C++ Vulnerability Dataset with Comprehensive Metadata and VCCs](https://arxiv.org/abs/2505.08503) | 2025 | MSR 2025 |
| [An Empirical Study of Fuzz Harness Degradation](https://arxiv.org/abs/2505.06177) | 2025 | PACMSE |
| [PRIMG : Efficient LLM-driven Test Generation Using Mutant Prioritization](https://arxiv.org/abs/2505.05584) | 2025 | EASE 2025 |
| [OSVBench: Benchmarking LLMs on Specification Generation Tasks for Operating System Verification](https://arxiv.org/abs/2504.20964) | 2025 | AAAI 2026 |
| [Seeking Specifications: The Case for Neuro-Symbolic Specification Synthesis](https://arxiv.org/abs/2504.21061) | 2025 | Formal Aspects of Computing |
| [Tracking the Moving Target: A Framework for Continuous Evaluation of LLM Test Generation in Industry](https://arxiv.org/abs/2504.18985) | 2025 | EASE 2025 |
| [Cottontail: Large Language Model-Driven Concolic Execution for Highly Structured Test Input Generation](https://arxiv.org/abs/2504.17542) | 2025 | IEEE S&amp;P 2026 |
| [GraphQLer: Enhancing GraphQL Security with Context-Aware API Testing](https://arxiv.org/abs/2504.13358) | 2025 | ASE 2026 |
| [Towards Automated Formal Verification of Backend Systems with LLMs](https://arxiv.org/abs/2506.10998) | 2025 | arXiv preprint |
| [Tratto: A Neuro-Symbolic Approach to Deriving Axiomatic Test Oracles](https://arxiv.org/abs/2504.04251) | 2025 | ISSTA 2025 |
| [Large Language Model Powered Symbolic Execution](https://arxiv.org/abs/2505.13452) | 2025 | OOPSLA 2025 |
| [PROMFUZZ: Leveraging LLM-Driven and Bug-Oriented Composite Analysis for Detecting Functional Bugs in Smart Contracts](https://arxiv.org/abs/2503.23718) | 2025 | ASE 2025 |
| [Testora: Using Natural Language Intent to Detect Behavioral Regressions](https://arxiv.org/abs/2503.18597) | 2025 | ICSE 2026 Companion |
| [Bugdar: AI-Augmented Secure Code Review for GitHub Pull Requests](https://arxiv.org/abs/2503.17302) | 2025 | IEEE CAI 2025 |
| [CVE-Bench: A Benchmark for AI Agents' Ability to Exploit Real-World Web Application Vulnerabilities](https://arxiv.org/abs/2503.17332) | 2025 | arXiv preprint |
| [Automatic Generation of Safety-compliant Linear Temporal Logic via Large Language Model: A Self-supervised Framework](https://arxiv.org/abs/2503.15840) | 2025 | IJCNN 2026 |
| [CodeReviewQA: The Code Review Comprehension Assessment for Large Language Models](https://arxiv.org/abs/2503.16167) | 2025 | ACL 2025 Findings |
| [Issue2Test: Generating Reproducing Test Cases from Issue Reports](https://arxiv.org/abs/2503.16320) | 2025 | ICSE 2026 Companion |
| [Unify and Triumph: Polyglot, Diverse, and Self-Consistent Generation of Unit Tests with LLMs](https://arxiv.org/abs/2503.16144) | 2025 | arXiv preprint |
| [UTFix: Change Aware Unit Test Repairing using LLM](https://arxiv.org/abs/2503.14924) | 2025 | OOPSLA 2025 |
| [TestForge: Feedback-Driven, Agentic Test Suite Generation](https://arxiv.org/abs/2503.14713) | 2025 | arXiv preprint |
| [Type-aware LLM-based Regression Test Generation for Python Programs](https://arxiv.org/abs/2503.14000) | 2025 | TOSEM |
| [LLM Test Generation via Iterative Hybrid Program Analysis](https://arxiv.org/abs/2503.13580) | 2025 | ICSE 2026 Companion |
| [KNighter: Transforming Static Analysis with LLM-Synthesized Checkers](https://arxiv.org/abs/2503.09002) | 2025 | SOSP 2025 |
| [Static Program Analysis Guided LLM Based Unit Test Generation](https://arxiv.org/abs/2503.05394) | 2025 | arXiv preprint |
| [Towards Large Language Model Guided Kernel Direct Fuzzing](https://arxiv.org/abs/2503.02301) | 2025 | arXiv preprint |
| [Towards Reliable LLM-Driven Fuzz Testing: Vision and Road Ahead](https://arxiv.org/abs/2503.00795) | 2025 | arXiv preprint |
| [Measuring Determinism in Large Language Models for Software Code Review](https://arxiv.org/abs/2502.20747) | 2025 | arXiv preprint |
| [ClassInvGen: Class Invariant Synthesis using Large Language Models](https://arxiv.org/abs/2502.18917) | 2025 | arXiv preprint |
| [Can LLMs Reason About Program Semantics? A Comprehensive Evaluation of LLMs on Formal Specification Inference](https://arxiv.org/abs/2503.04779) | 2025 | ACL 2025 |
| [Improving Deep Assertion Generation via Fine-Tuning Retrieval-Augmented Pre-trained Language Models](https://arxiv.org/abs/2502.16071) | 2025 | TOSEM 2025 |
| [Less is More: On the Importance of Data Quality for Unit Test Generation](https://arxiv.org/abs/2502.14212) | 2025 | PACMSE |
| [EquiBench: Benchmarking Large Language Models' Reasoning about Program Semantics via Equivalence Checking](https://arxiv.org/abs/2502.12466) | 2025 | EMNLP 2025 |
| [BaxBench: Can LLMs Generate Correct and Secure Backends?](https://arxiv.org/abs/2502.11844) | 2025 | arXiv preprint |
| [Building A Proof-Oriented Programmer That Is 64% Better Than GPT-4o Under Data Scarcity](https://arxiv.org/abs/2502.11901) | 2025 | ACL 2025 Findings |
| [Improving Retrieval-Augmented Deep Assertion Generation via Joint Training](https://arxiv.org/abs/2502.10696) | 2025 | TSE |
| [Unit Testing Past vs. Present: Examining LLMs' Impact on Defect Detection and Efficiency](https://arxiv.org/abs/2502.09801) | 2025 | ICST 2025 |
| [CLOVER: A Test Case Generation Benchmark with Coverage, Long-Context, and Verification](https://arxiv.org/abs/2502.08806) | 2025 | arXiv preprint |
| [SoK: Where to Fuzz? Assessing Target Selection Methods in Directed Fuzzing](https://arxiv.org/abs/2502.08341) | 2025 | AsiaCCS 2024 |
| [MultiFileTest: A Multi-File-Level LLM Unit Test Generation Benchmark and Impact of Error Fixing Mechanisms](https://arxiv.org/abs/2502.06556) | 2025 | ACL 2026 Findings |
| [Proving the Coding Interview: A Benchmark for Formally Verified Code Generation](https://arxiv.org/abs/2502.05714) | 2025 | ICSE 2025 Workshop: LLM4Code |
| [Otter: Generating Tests from Issues to Validate SWE Patches](https://arxiv.org/abs/2502.05368) | 2025 | ICML 2025 |
| [RAG-Verus: Repository-Level Program Verification with LLMs using Retrieval Augmented Generation](https://arxiv.org/abs/2502.05344) | 2025 | LMPL 2025 |
| [A Contemporary Survey of Large Language Model Assisted Program Analysis](https://arxiv.org/abs/2502.18474) | 2025 | arXiv preprint |
| [A Match Made in Heaven? AI-driven Matching of Vulnerabilities and Security Unit Tests](https://arxiv.org/abs/2502.03365) | 2025 | MSR 2026 |
| [AsserT5: Test Assertion Generation Using a Fine-Tuned Code Language Model](https://arxiv.org/abs/2502.02708) | 2025 | AST 2025 |
| [Too Noisy To Learn: Enhancing Data Quality for Code Review Comment Generation](https://arxiv.org/abs/2502.02757) | 2025 | MSR 2025 |
| [Agentic Bug Reproduction for Effective Automated Program Repair at Google](https://arxiv.org/abs/2502.01821) | 2025 | arXiv preprint |
| [Low-Cost and Comprehensive Non-textual Input Fuzzing with LLM-Synthesized Input Generators](https://arxiv.org/abs/2501.19282) | 2025 | USENIX Security 2025 |
| [RepoAudit: An Autonomous LLM-Agent for Repository-Level Code Auditing](https://arxiv.org/abs/2501.18160) | 2025 | arXiv preprint |
| [AugmenTest: Enhancing Tests with LLM-Driven Oracles](https://arxiv.org/abs/2501.17461) | 2025 | ICST 2025 |
| [What is Formal Verification without Specifications? A Survey on mining LTL Specifications](https://arxiv.org/abs/2501.16274) | 2025 | arXiv preprint |
| [BitsAI-CR: Automated Code Review via LLM in Practice](https://arxiv.org/abs/2501.15134) | 2025 | FSE 2025 |
| [VulnBot: Autonomous Penetration Testing for A Multi-Agent Collaborative Framework](https://arxiv.org/abs/2501.13411) | 2025 | arXiv preprint |
| [Mutation-Guided LLM-based Test Generation at Meta](https://arxiv.org/abs/2501.12862) | 2025 | FSE 2025 Industry Track |
| [Evaluating LLM-Based Regression Test Generation](https://arxiv.org/abs/2501.11086) | 2025 | FSE 2025 |
| [Test Wars: A Comparative Study of SBST, Symbolic Execution, and LLM-Based Approaches to Unit Test Generation](https://arxiv.org/abs/2501.10200) | 2025 | ICST 2025 |
| [CWEval: Outcome-driven Evaluation on Functionality and Security of LLM Code Generation](https://arxiv.org/abs/2501.08200) | 2025 | ICSE 2025 Workshop: LLM4Code |
| [Enhancing LLM's Ability to Generate More Repository-Aware Unit Tests Through Precise Contextual Information Injection](https://arxiv.org/abs/2501.07425) | 2025 | ASE 2025 |
| [Hold On! Is My Feedback Useful? Evaluating the Usefulness of Code Review Comments](https://arxiv.org/abs/2501.06738) | 2025 | EMSE |
| [Deep Assessment of Code Review Generation Approaches: Beyond Lexical Similarity](https://arxiv.org/abs/2501.05176) | 2025 | arXiv preprint |
| [Your Fix Is My Exploit: Enabling Comprehensive DL Library API Fuzzing with Large Language Models](https://arxiv.org/abs/2501.04312) | 2025 | ICSE 2025 Companion |
| [Retrieval-Augmented TLAPS Proof Generation with Large Language Models](https://arxiv.org/abs/2501.03073) | 2025 | arXiv preprint |
| [Human and Machine: How Software Engineers Perceive and Engage with AI-Assisted Code Reviews Compared to Their Peers](https://arxiv.org/abs/2501.02092) | 2025 | CHASE 2025 |
| [Distilling Desired Comments for Enhanced Code Review with Large Language Models](https://arxiv.org/abs/2412.20340) | 2024 | arXiv preprint |
| [How Propense Are Large Language Models at Producing Code Smells? A Benchmarking Study](https://arxiv.org/abs/2412.18989) | 2024 | ICSE 2025 NIER |
| [Automated Code Review In Practice](https://arxiv.org/abs/2412.18531) | 2024 | ICSE 2025 SEIP |
| [DeepCRCEval: Revisiting the Evaluation of Code Review Comment Generation](https://arxiv.org/abs/2412.18291) | 2024 | FASE 2025 |
| [A Large-scale Empirical Study on Fine-tuning Large Language Models for Unit Testing](https://arxiv.org/abs/2412.16620) | 2024 | ISSTA 2025 |
| [Large Language Model assisted Hybrid Fuzzing](https://arxiv.org/abs/2412.15931) | 2024 | TSE |
| [From Vulnerabilities to Remediation: A Systematic Literature Review of LLMs in Code Security](https://arxiv.org/abs/2412.15004) | 2024 | arXiv preprint |
| [Design choices made by LLM-based test generators prevent them from finding bugs](https://arxiv.org/abs/2412.14137) | 2024 | arXiv preprint |
| [Rango: Adaptive Retrieval-Augmented Proving for Automated Software Verification](https://arxiv.org/abs/2412.14063) | 2024 | ICSE 2025 Companion |
| [Can LLM Prompting Serve as a Proxy for Static Analysis in Vulnerability Detection](https://arxiv.org/abs/2412.12039) | 2024 | arXiv preprint |
| [Direction for Detection: A Survey of Automated Vulnerability Detection and all of its Pain Points](https://arxiv.org/abs/2412.11194) | 2024 | Transactions on Machine Learning Research (TMLR), 2026 |
| [Enhancing Automated Loop Invariant Generation for Complex Programs with Large Language Models](https://arxiv.org/abs/2412.10483) | 2024 | Science of Computer Programming |
| [Doc2OracLL: Investigating the Impact of Documentation on LLM-based Test Oracle Generation](https://arxiv.org/abs/2412.09360) | 2024 | FSE 2025 |
| [AlphaVerus: Bootstrapping Formally Verified Code Generation through Self-Improving Translation and Treefinement](https://arxiv.org/abs/2412.06176) | 2024 | arXiv preprint |
| [CPP-UT-Bench: Can LLMs Write Complex Unit Tests in C++?](https://arxiv.org/abs/2412.02735) | 2024 | arXiv preprint |
| [What You See Is What You Get: Attention-based Self-guided Automatic Unit Test Generation](https://arxiv.org/abs/2412.00828) | 2024 | ICSE 2025 Companion |
| [VeCoGen: Automating Generation of Formally Verified C Code with Large Language Models](https://arxiv.org/abs/2411.19275) | 2024 | FormaliSE 2025 |
| [Harnessing Large Language Models for Seed Generation in Greybox Fuzzing](https://arxiv.org/abs/2411.18143) | 2024 | DSN 2026 Companion |
| [The Power of Types: Exploring the Impact of Type Checking on Neural Bug Detection in Dynamically Typed Languages](https://arxiv.org/abs/2411.15368) | 2024 | ICSE 2025 Companion |
| [CKGFuzzer: LLM-Based Fuzz Driver Generation Enhanced By Code Knowledge Graph](https://arxiv.org/abs/2411.11532) | 2024 | ICSE 2025 Companion |
| [REACCEPT: Automated Co-evolution of Production and Test Code Based on Dynamic Validation and Large Language Models](https://arxiv.org/abs/2411.11033) | 2024 | ISSTA 2025 |
| [Prompting and Fine-tuning Large Language Models for Automated Code Review Comment Generation](https://arxiv.org/abs/2411.10129) | 2024 | arXiv preprint |
| [Toward Automated Validation of Language Model Synthesized Test Cases using Semantic Entropy](https://arxiv.org/abs/2411.08254) | 2024 | TSE |
| [RedCode: Risky Code Execution and Generation Benchmark for Code Agents](https://arxiv.org/abs/2411.07781) | 2024 | NeurIPS 2024 Datasets and Benchmarks |
| [Impact of LLM-based Review Comment Generation in Practice: A Mixed Open-/Closed-source User Study](https://arxiv.org/abs/2411.07091) | 2024 | arXiv preprint |
| [dafny-annotator: AI-Assisted Verification of Dafny Programs](https://arxiv.org/abs/2411.15143) | 2024 | arXiv preprint |
| [Parameter-Efficient Fine-Tuning of Large Language Models for Unit Test Generation: An Empirical Study](https://arxiv.org/abs/2411.02462) | 2024 | arXiv preprint |
| [Can we find bugs using LLM-generated oracles?](https://arxiv.org/abs/2410.21136) | 2024 | arXiv preprint |
| [Cobblestone: A Divide-and-Conquer Approach for Automating Formal Verification](https://arxiv.org/abs/2410.19940) | 2024 | ICSE 2026 Companion |
| [CoqPilot, a plugin for LLM-based generation of proofs](https://arxiv.org/abs/2410.19605) | 2024 | ASE 2024 Demonstrations |
| [Security of Language Models for Code: A Systematic Literature Review](https://arxiv.org/abs/2410.15631) | 2024 | TOSEM |
| [Towards Automated Verification of LLM-Synthesized C Programs](https://arxiv.org/abs/2410.14835) | 2024 | arXiv preprint |
| [TestGenEval: A Real World Unit Test Generation and Test Completion Benchmark](https://arxiv.org/abs/2410.00752) | 2024 | ICLR 2025 |
| [CRScore: Grounding Automated Evaluation of Code Review Comments in Code Claims and Smells](https://arxiv.org/abs/2409.19801) | 2024 | NAACL 2025 |
| [Software Security Analysis in 2030 and Beyond: A Research Roadmap](https://arxiv.org/abs/2409.17844) | 2024 | TOSEM |
| [TestBench: Evaluating Class-Level Test Case Generation Capability of Large Language Models](https://arxiv.org/abs/2409.17561) | 2024 | FCS |
| [Vulnerability-Triggering Test Case Generation from Third-Party Libraries](https://arxiv.org/abs/2409.16701) | 2024 | FORGE 2025 |
| [EnIGMA: Interactive Tools Substantially Assist LM Agents in Finding Security Vulnerabilities](https://arxiv.org/abs/2409.16165) | 2024 | ICML 2025 |
| [Proof Automation with Large Language Models](https://arxiv.org/abs/2409.14274) | 2024 | ASE 2024 |
| [AutoVerus: Automated Proof Generation for Rust Code](https://arxiv.org/abs/2409.13082) | 2024 | OOPSLA 2025 |
| [Retrieval-Augmented Test Generation: How Far Are We?](https://arxiv.org/abs/2409.12682) | 2024 | ICSE 2026 Companion |
| [Leveraging Reviewer Experience in Code Review Comment Generation](https://arxiv.org/abs/2409.10959) | 2024 | TOSEM |
| [Measuring the Influence of Incorrect Code on Test Generation](https://arxiv.org/abs/2409.09464) | 2024 | ICSE 2026 Companion |
| [Python Symbolic Execution with LLM-powered Code Generation](https://arxiv.org/abs/2409.09271) | 2024 | arXiv preprint |
| [Exploring the Integration of Large Language Models in Industrial Test Maintenance Processes](https://arxiv.org/abs/2409.06416) | 2024 | JSS |
| [ASTER: Natural and Multi-language Unit Test Generation with LLMs](https://arxiv.org/abs/2409.03093) | 2024 | ICSE 2025 SEIP |
| [HITS: High-coverage LLM-based Unit Test Generation via Method Slicing](https://arxiv.org/abs/2408.11324) | 2024 | ASE 2024 |
| [Impact of Large Language Models of Code on Fault Localization](https://arxiv.org/abs/2408.09657) | 2024 | ICST 2025 |
| [TestART: Improving LLM-based Unit Testing via Co-evolution of Automated Generation and Repair Iteration](https://arxiv.org/abs/2408.03095) | 2024 | TOSEM |
| [ARVO: Atlas of Reproducible Vulnerabilities for Open-Source Software](https://arxiv.org/abs/2408.02153) | 2024 | EuroS&amp;P 2026 |
| [Large Language Models for Equivalent Mutant Detection: How Far Are We?](https://arxiv.org/abs/2408.01760) | 2024 | ISSTA 2024 |
| [Comparison of Static Application Security Testing Tools and Large Language Models for Repo-level Vulnerability Detection](https://arxiv.org/abs/2407.16235) | 2024 | arXiv preprint |
| [Harnessing the Power of LLMs: Automating Unit Test Generation for High-Performance Computing](https://arxiv.org/abs/2407.05202) | 2024 | arXiv preprint |
| [Fix the Tests: Augmenting LLMs to Repair Test Cases with Static Collector and Neural Reranker](https://arxiv.org/abs/2407.03625) | 2024 | ISSRE 2024 |
| [Large-scale, Independent and Comprehensive study of the power of LLMs for test case generation](https://arxiv.org/abs/2407.00225) | 2024 | EMSE |
| [On the Evaluation of Large Language Models in Unit Test Generation](https://arxiv.org/abs/2406.18181) | 2024 | ASE 2024 |
| [Towards Large Language Model Aided Program Refinement](https://arxiv.org/abs/2406.18616) | 2024 | PACMPL 2025 |
| [CasModaTest: A Cascaded and Model-agnostic Self-directed Framework for Unit Test Generation](https://arxiv.org/abs/2406.15743) | 2024 | ISSRE 2024 |
| [Specify What? Enhancing Neural Specification Synthesis by Symbolic Methods](https://arxiv.org/abs/2406.15540) | 2024 | arXiv preprint |
| [MegaVul: A C/C++ Vulnerability Dataset with Comprehensive Code Representation](https://arxiv.org/abs/2406.12415) | 2024 | MSR 2024 |
| [SWT-Bench: Testing and Validating Real-World Bug-Fixes with Code Agents](https://arxiv.org/abs/2406.12952) | 2024 | NeurIPS 2024 |
| [Vul-RAG: Enhancing LLM-based Vulnerability Detection via Knowledge-level RAG](https://arxiv.org/abs/2406.11147) | 2024 | TOSEM |
| [DafnyBench: A Benchmark for Formal Software Verification](https://arxiv.org/abs/2406.08467) | 2024 | arXiv preprint |
| [We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs](https://arxiv.org/abs/2406.10279) | 2024 | USENIX Security 2025 |
| [LLAMAFUZZ: Large Language Model Enhanced Greybox Fuzzing](https://arxiv.org/abs/2406.07714) | 2024 | AST 2026 |
| [VulDetectBench: Evaluating the Deep Capability of Vulnerability Detection with Large Language Models](https://arxiv.org/abs/2406.07595) | 2024 | arXiv preprint |
| [TESTEVAL: Benchmarking Large Language Models for Test Case Generation](https://arxiv.org/abs/2406.04531) | 2024 | NAACL 2025 Findings |
| [Verified Code Transpilation with LLMs](https://arxiv.org/abs/2406.03003) | 2024 | NeurIPS 2024 |
| [A Roadmap on Modern Code Review: Challenges and Opportunities](https://arxiv.org/abs/2405.18216) | 2024 | TOSEM |
| [IRIS: LLM-Assisted Static Analysis for Detecting Security Vulnerabilities](https://arxiv.org/abs/2405.17238) | 2024 | ICLR 2025 |
| [exLong: Generating Exceptional Behavior Tests with Large Language Models](https://arxiv.org/abs/2405.14619) | 2024 | ICSE 2025 Companion |
| [AI-Assisted Assessment of Coding Practices in Modern Code Review](https://arxiv.org/abs/2405.13565) | 2024 | AIware 2024 |
| [Automated Repair of AI Code with Large Language Models and Formal Verification](https://arxiv.org/abs/2405.08848) | 2024 | arXiv preprint |
| [CoqPyt: Proof Navigation in Python in the Era of LLMs](https://arxiv.org/abs/2405.04282) | 2024 | FSE 2024 Demonstrations |
| [TOGLL: Correct and Strong Test Oracle Generation with LLMs](https://arxiv.org/abs/2405.03786) | 2024 | ICSE 2025 Companion |
| [PropertyGPT: LLM-driven Formal Verification of Smart Contracts through Retrieval-Augmented Property Generation](https://arxiv.org/abs/2405.02580) | 2024 | NDSS 2025 |
| [Towards Neural Synthesis for SMT-Assisted Proof-Oriented Programming](https://arxiv.org/abs/2405.01787) | 2024 | ICSE 2025 Companion |
| [AI-powered Code Review with LLMs: Early Results](https://arxiv.org/abs/2404.18496) | 2024 | arXiv preprint |
| [When Fuzzing Meets LLMs: Challenges and Opportunities](https://arxiv.org/abs/2404.16297) | 2024 | FSE 2024 |
| [Large Language Models as Test Case Generators: Performance Evaluation and Enhancement](https://arxiv.org/abs/2404.13340) | 2024 | arXiv preprint |
| [Lean Copilot: Large Language Models as Copilots for Theorem Proving in Lean](https://arxiv.org/abs/2404.12534) | 2024 | NeuS 2025 |
| [An Empirical Evaluation of Pre-trained Large Language Models for Repairing Declarative Formal Specifications](https://arxiv.org/abs/2404.11050) | 2024 | EMSE |
| [LLMorpheus: Mutation Testing using Large Language Models](https://arxiv.org/abs/2404.09952) | 2024 | TSE |
| [Advancing Code Coverage: Incorporating Program Analysis with Large Language Models](https://arxiv.org/abs/2404.04966) | 2024 | TOSEM |
| [Large Language Model for Vulnerability Detection and Repair: Literature Review and the Road Ahead](https://arxiv.org/abs/2404.02525) | 2024 | arXiv preprint |
| [Enchanting Program Specification Synthesis by Large Language Models using Static Analysis and Program Verification](https://arxiv.org/abs/2404.00762) | 2024 | arXiv preprint |
| [Evaluating Large Language Models for Line-Level Vulnerability Localization](https://arxiv.org/abs/2404.00287) | 2024 | TSE |
| [Vulnerability Detection with Code Language Models: How Far Are We?](https://arxiv.org/abs/2403.18624) | 2024 | ICSE 2025 Companion |
| [AgentFL: Scaling LLM-based Fault Localization to Project-Level Context](https://arxiv.org/abs/2403.16362) | 2024 | TSE |
| [To Err is Machine: Vulnerability Detection Challenges LLM Reasoning](https://arxiv.org/abs/2403.17218) | 2024 | arXiv preprint |
| [CoverUp: Effective High Coverage Test Generation for Python](https://arxiv.org/abs/2403.16218) | 2024 | FSE 2025 |
| [Bugs in Large Language Models Generated Code: An Empirical Study](https://arxiv.org/abs/2403.08937) | 2024 | EMSE |
| [Automated Unit Test Improvement using Large Language Models at Meta](https://arxiv.org/abs/2402.09171) | 2024 | FSE 2024 |
| [VerMCTS: Synthesizing Multi-Step Programs using a Verifier, a Large Language Model, and Tree Search](https://arxiv.org/abs/2402.08147) | 2024 | arXiv preprint |
| [Improving Automated Code Reviews: Learning from Experience](https://arxiv.org/abs/2402.03777) | 2024 | MSR 2024 |
| [GitBug-Java: A Reproducible Benchmark of Recent Java Bugs](https://arxiv.org/abs/2402.02961) | 2024 | MSR 2024 |
| [CodeAgent: Autonomous Communicative Agents for Code Review](https://arxiv.org/abs/2402.02172) | 2024 | EMNLP 2024 |
| [Improving the Learning of Code Review Successive Tasks with Cross-Task Knowledge Distillation](https://arxiv.org/abs/2402.02063) | 2024 | FSE 2024 |
| [Fine-Tuning and Prompt Engineering for Large Language Models-based Code Review Automation](https://arxiv.org/abs/2402.00905) | 2024 | IST |
| [On the Challenges of Fuzzing Techniques via Large Language Models](https://arxiv.org/abs/2402.00350) | 2024 | arXiv preprint |
| [Towards AI-Assisted Synthesis of Verified Dafny Methods](https://arxiv.org/abs/2402.00247) | 2024 | FSE 2024 |
| [Code-Aware Prompting: A study of Coverage Guided Test Generation in Regression Setting using LLM](https://arxiv.org/abs/2402.00097) | 2024 | FSE 2024 |
| [Enhancing Translation Validation of Compiler Transformations with Large Language Models](https://arxiv.org/abs/2401.16797) | 2024 | arXiv preprint |
| [An Insight into Security Code Review with LLMs: Capabilities, Obstacles, and Influential Factors](https://arxiv.org/abs/2401.16310) | 2024 | arXiv preprint |
| [BugsInPy: A Database of Existing Bugs in Python Programs to Enable Controlled Testing and Debugging Studies](https://arxiv.org/abs/2401.15481) | 2024 | FSE 2020 |
| [ReposVul: A Repository-Level High-Quality Vulnerability Dataset](https://arxiv.org/abs/2401.13169) | 2024 | ICSE 2024 Companion |
| [LLM4Fuzz: Guided Fuzzing of Smart Contracts with Large Language Models](https://arxiv.org/abs/2401.11108) | 2024 | arXiv preprint |
| [Automated Test Case Repair Using Language Models](https://arxiv.org/abs/2401.06765) | 2024 | TSE |
| [TestSpark: IntelliJ IDEA's Ultimate Test Generation Companion](https://arxiv.org/abs/2401.06580) | 2024 | ICSE 2024 Companion |
| [Code Review Automation: Strengths and Weaknesses of the State of the Art](https://arxiv.org/abs/2401.05136) | 2024 | TSE |
| [Leveraging Large Language Models to Boost Dafny's Developers Productivity](https://arxiv.org/abs/2401.00963) | 2024 | FormaliSE 2024 |
| [KernelGPT: Enhanced Kernel Fuzzing via Large Language Models](https://arxiv.org/abs/2401.00563) | 2023 | ASPLOS 2025 |
| [Enriching Automatic Test Case Generation by Extracting Relevant Test Inputs from Bug Reports](https://arxiv.org/abs/2312.14898) | 2023 | EMSE |
| [Finding Inductive Loop Invariants using Large Language Models](https://arxiv.org/abs/2311.07948) | 2023 | arXiv preprint |
| [Leveraging Large Language Models for Automated Proof Synthesis in Rust](https://arxiv.org/abs/2311.03739) | 2023 | arXiv preprint |
| [Pitfalls in Language Models for Code Intelligence: A Taxonomy and Survey](https://arxiv.org/abs/2310.17903) | 2023 | arXiv preprint |
| [Clover: Closed-Loop Verifiable Code Generation](https://arxiv.org/abs/2310.17807) | 2023 | arXiv preprint |
| [WhiteFox: White-Box Compiler Fuzzing Empowered by Large Language Models](https://arxiv.org/abs/2310.15991) | 2023 | OOPSLA 2024 |
| [ChatGPT for Vulnerability Detection, Classification, and Repair: How Far Are We?](https://arxiv.org/abs/2310.09810) | 2023 | APSEC 2023 |
| [Ranking LLM-Generated Loop Invariants for Program Verification](https://arxiv.org/abs/2310.09342) | 2023 | EMNLP 2023 Findings |
| [Automatic Generation of Test Cases based on Bug Reports: a Feasibility Study with Large Language Models](https://arxiv.org/abs/2310.06320) | 2023 | ICSE 2024 Companion |
| [The Program Testing Ability of Large Language Models for Code](https://arxiv.org/abs/2310.05727) | 2023 | EMNLP 2024 |
| [Lemur: Integrating Large Language Models in Automated Program Verification](https://arxiv.org/abs/2310.04870) | 2023 | ICLR 2024 |
| [Can Large Language Models Transform Natural Language Intent into Formal Method Postconditions?](https://arxiv.org/abs/2310.01831) | 2023 | FSE 2024 |
| [Large Language Models for Test-Free Fault Localization](https://arxiv.org/abs/2310.01726) | 2023 | ICSE 2024 Companion |
| [Reinforcement Learning from Automatic Feedback for High-Quality Unit Test Generation](https://arxiv.org/abs/2310.02368) | 2023 | ICSE 2025 Workshop: DeepTest |
| [Automatically Testing Functional Properties of Code Translation Models](https://arxiv.org/abs/2309.12813) | 2023 | AAAI 2024 |
| [Effective Test Generation Using Pre-trained Large Language Models and Mutation Testing](https://arxiv.org/abs/2308.16557) | 2023 | IST |
| [ZC3: Zero-Shot Cross-Language Code Clone Detection](https://arxiv.org/abs/2308.13754) | 2023 | ASE 2023 |
| [LLaMA-Reviewer: Advancing Code Review Automation with Large Language Models through Parameter-Efficient Fine-Tuning](https://arxiv.org/abs/2308.11148) | 2023 | ISSRE 2023 |
| [PentestGPT: An LLM-empowered Automatic Penetration Testing Tool](https://arxiv.org/abs/2308.06782) | 2023 | USENIX Security 2024 |
| [Fuzz4All: Universal Fuzzing with Large Language Models](https://arxiv.org/abs/2308.04748) | 2023 | ICSE 2024 Companion |
| [Towards Understanding the Capability of Large Language Models on Code Clone Detection: A Survey](https://arxiv.org/abs/2308.01191) | 2023 | arXiv preprint |
| [The Hitchhiker's Guide to Program Analysis: A Journey with Large Language Models](https://arxiv.org/abs/2308.00245) | 2023 | arXiv preprint |
| [Getting pwn'd by AI: Penetration Testing with Large Language Models](https://arxiv.org/abs/2308.00121) | 2023 | FSE 2023 |
| [How Effective Are They? Exploring Large Language Model Based Fuzz Driver Generation](https://arxiv.org/abs/2307.12469) | 2023 | ISSTA 2024 |
| [Software Testing with Large Language Models: Survey, Landscape, and Vision](https://arxiv.org/abs/2307.07221) | 2023 | IEEE Transactions on Software Engineering |
| [Can Large Language Models Write Good Property-Based Tests?](https://arxiv.org/abs/2307.04346) | 2023 | arXiv preprint |
| [ChatGPT vs SBST: A Comparative Assessment of Unit Test Suite Generation](https://arxiv.org/abs/2307.00588) | 2023 | TSE |
| [LeanDojo: Theorem Proving with Retrieval-Augmented Language Models](https://arxiv.org/abs/2306.15626) | 2023 | NeurIPS 2023 Datasets and Benchmarks |
| [FlakyFix: Using Large Language Models for Predicting Flaky Test Fix Categories and Test Code Repair](https://arxiv.org/abs/2307.00012) | 2023 | TSE |
| [ChatUniTest: A Framework for LLM-Based Test Generation](https://arxiv.org/abs/2305.04764) | 2023 | FSE 2024 Demonstrations |
| [No More Manual Tests? Evaluating and Improving ChatGPT for Unit Test Generation](https://arxiv.org/abs/2305.04207) | 2023 | FSE 2024 |
| [Using Large Language Models to Generate JUnit Tests: An Empirical Study](https://arxiv.org/abs/2305.00418) | 2023 | EASE 2024 |
| [Nuances are the Key: Unlocking ChatGPT to Find Failure-Inducing Tests with Differential Prompting](https://arxiv.org/abs/2304.11686) | 2023 | ASE 2023 |
| [Large Language Models are Edge-Case Fuzzers: Testing Deep Learning Libraries via FuzzGPT](https://arxiv.org/abs/2304.02014) | 2023 | arXiv preprint |
| [DiverseVul: A New Vulnerable Source Code Dataset for Deep Learning Based Vulnerability Detection](https://arxiv.org/abs/2304.00409) | 2023 | RAID 2023 |
| [Benchmarking Software Vulnerability Detection Techniques: A Survey](https://arxiv.org/abs/2303.16362) | 2023 | arXiv preprint |
| [Generation-based Code Review Automation: How Far Are We?](https://arxiv.org/abs/2303.07221) | 2023 | ICPC 2023 |
| [nl2spec: Interactively Translating Unstructured Natural Language to Temporal Logics with Large Language Models](https://arxiv.org/abs/2303.04864) | 2023 | arXiv preprint |
| [An Empirical Evaluation of Using Large Language Models for Automated Unit Test Generation](https://arxiv.org/abs/2302.06527) | 2023 | TSE |
| [Perfect is the enemy of test oracle](https://arxiv.org/abs/2302.01488) | 2023 | FSE 2022 |
| [Efficient Mutation Testing via Pre-Trained Language Models](https://arxiv.org/abs/2301.03543) | 2023 | arXiv preprint |
| [Large Language Models are Few-shot Testers: Exploring LLM-based General Bug Reproduction](https://arxiv.org/abs/2209.11515) | 2022 | ICSE 2023 Companion |

### Release care

Deciding whether a version can ship: version-level system testing, release evidence, upgrade and compatibility checks, release drills. Feature-level tests belong to Feature care; what happens after deployment belongs to Runtime care.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Operational Environment Boundary Testing for Infrastructure as Code](https://arxiv.org/abs/2612.40155) | 2026 | ICSE 2027 |
| [How Safe Is Your Terraform Pipeline? A Study of CI/CD Gating Practices in Public GitHub Workflows](https://arxiv.org/abs/2612.39463) | 2026 | arXiv preprint |
| [Correct Code, Broken Contributions? SWE-CC: Benchmarking Repository Policy Compliance for Coding Agents](https://arxiv.org/abs/2610.06193) | 2026 | arXiv preprint |
| [Beyond Fixed Fault Models: Comparing LLM-Based and Rule-Based Fault Injection in OpenStack](https://arxiv.org/abs/2609.08681) | 2026 | arXiv preprint |
| [BreakGuard: Towards Detecting Dependency Breaking Changes with LLM-Generated Tests](https://arxiv.org/abs/2608.20167) | 2026 | arXiv preprint |
| [Validating LLM-Modernized Scientific Software Through Differential Fault Injection](https://arxiv.org/abs/2608.14527) | 2026 | arXiv preprint |
| [IaC-Guard-V: A Verification Framework for LLM-Generated Infrastructure-as-Code Repairs](https://arxiv.org/abs/2609.28488) | 2026 | QRS 2026 |
| [Can Large Language Models Resolve Real Java Merge Conflicts? An Evaluation with a Calibrated LLM-as-Judge](https://arxiv.org/abs/2607.27674) | 2026 | arXiv preprint |
| [LLM-Based Automated Diagnosis Of Integration Test Failures At Google](https://arxiv.org/abs/2604.12108) | 2026 | ICSE 2026 SEIP |
| [Safer Builders, Risky Maintainers: A Comparative Study of Breaking Changes in Human vs Agentic PRs](https://arxiv.org/abs/2603.27524) | 2026 | MSR 2026 |
| [Scaling Mobile Chaos Testing with AI-Driven Test Execution](https://arxiv.org/abs/2602.06223) | 2026 | ICSE 2026 SEIP |
| [Cast: Automated Resilience Testing for Production Cloud Service Systems](https://arxiv.org/abs/2602.00972) | 2026 | ICSE 2026 SEIP |
| [LLMs-Powered Real-Time Fault Injection: An Approach Toward Intelligent Fault Test Cases Generation](https://arxiv.org/abs/2511.19132) | 2025 | ITSC 2025 |
| [Automated Discovery of Test Oracles for Database Management Systems Using LLMs](https://arxiv.org/abs/2510.06663) | 2025 | PACMMOD 2026 |
| [PCREQ: Automated Inference of Compatible Requirements for Python Third-party Library Upgrades](https://arxiv.org/abs/2508.02023) | 2025 | TOSEM |
| [Client--Library Compatibility Testing with API Interaction Snapshots](https://arxiv.org/abs/2507.20814) | 2025 | ICSME 2025 |
| [PyResBugs: A Dataset of Residual Python Bugs for Natural Language-Driven Fault Injection](https://arxiv.org/abs/2505.05777) | 2025 | arXiv preprint |
| [ChaosEater: Fully Automating Chaos Engineering with Large Language Models](https://arxiv.org/abs/2501.11107) | 2025 | arXiv preprint |

### Runtime care

Care that continues after deployment and closes the loop: canary and rollout verification, runtime monitoring and verification, root-cause analysis and escape attribution, turning production issues back into test cases, and auditing agent trajectories. General operations platforms do not count.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Production Engineering Benchmark (PEB): Grading AI Agents on Live Production Systems](https://arxiv.org/abs/2612.37838) | 2026 | arXiv preprint |
| [An Anatomy of Agent-Specific Bugs in LLM-Based Multi-Agent Systems](https://arxiv.org/abs/2612.32710) | 2026 | SANER 2027 |
| [Traceback to the Future: What Logs Add to LLM-Based Root-Cause Localization](https://arxiv.org/abs/2612.32895) | 2026 | arXiv preprint |
| [The Verification-Stopping Asymmetry in Long-Horizon Coding Agents: A Longitudinal Single-Practitioner Multi-Agent Field Study and Controlled Multi-Repository Agent Ablation](https://arxiv.org/abs/2612.31933) | 2026 | arXiv preprint |
| [HierarchicalRCA: A Multi-Agent Framework for Joint Root-Cause Diagnosis and Fault Propagation Reconstruction](https://arxiv.org/abs/2612.30905) | 2026 | arXiv preprint |
| [Same Question, Different Fault: Testing Agent Failure Attribution on Matched Traces](https://arxiv.org/abs/2612.30344) | 2026 | arXiv preprint |
| [ModCue: Model-Based Failure Attribution for LLM-Based Multi-Agent Systems](https://arxiv.org/abs/2612.26013) | 2026 | arXiv preprint |
| [Algorithmic Stability of LTL Safety Specification Mining for LLM Agent Runtime Monitors](https://arxiv.org/abs/2612.27492) | 2026 | ACML 2026 |
| [Harness Matters: Code Execution versus Analytical Tools for Agentic Root Cause Analysis](https://arxiv.org/abs/2612.24182) | 2026 | arXiv preprint |
| [Scoping Runbook Retrieval for LLM-Based Microservice Diagnosis](https://arxiv.org/abs/2612.24256) | 2026 | arXiv preprint |
| [Auditing the Winner: An Upper Bound on What Critic Disagreement Adds Beyond the Selector on SWE-Agent Trajectories](https://arxiv.org/abs/2612.22849) | 2026 | arXiv preprint |
| [Beyond Coding Agents: Deploying LLM Agents for Production Operations at WhatsApp](https://arxiv.org/abs/2612.21445) | 2026 | ICSE 2027 SEIP |
| [Trustworthiness of Coding Agents: A Software Development Lifecycle-Oriented Survey](https://arxiv.org/abs/2612.11858) | 2026 | arXiv preprint |
| [Forensic Localization in Multi-Agent Systems](https://arxiv.org/abs/2612.09438) | 2026 | NeurIPS 2026 |
| [When Should the Judge Be Asked? Gating LLM Judges in Rule-Based Root-Cause Attribution for Agent Failures](https://arxiv.org/abs/2612.08485) | 2026 | arXiv preprint |
| [A Survey for LLM Agent Trajectory Analysis: From Failure Attribution to Enhancement](https://arxiv.org/abs/2612.05702) | 2026 | TSE |
| [Green CI, Swallowed Errors: LLM Agents Clear Warnings but Keep the Bug](https://arxiv.org/abs/2612.02421) | 2026 | arXiv preprint |
| [MergeReady-Bench: Evaluating and Improving Coding Agents Beyond Test Passing](https://arxiv.org/abs/2612.02506) | 2026 | arXiv preprint |
| [The Placebo Improvement: Stress-Testing False Claims by Autonomous Research Agents](https://arxiv.org/abs/2612.02507) | 2026 | NeurIPS 2026 Workshop: AI for Meta-Science |
| [Sound Distributed Runtime Verification under Incomplete Evidence](https://arxiv.org/abs/2611.32868) | 2026 | ICDCN 2027 |
| [Blind to What They Can Fix: A Detection Gap in Self-Improving Agents](https://arxiv.org/abs/2611.29807) | 2026 | arXiv preprint |
| [When Tools Fail, Agents Fabricate: Silent Failure and Verification-First Oversight in Tool-Using LLM Agents](https://arxiv.org/abs/2611.28341) | 2026 | NeurIPS 2026 Workshop: Who Verifies the Agents? |
| [Characterizing and Detecting Unfaithful Work Reports by Coding Agents](https://arxiv.org/abs/2611.25760) | 2026 | arXiv preprint |
| [Agent Trajectories as Evidence for Software Quality Assurance](https://arxiv.org/abs/2611.22323) | 2026 | arXiv preprint |
| [Securing and Auditing Long-Horizon LLM Agents: State-Transfer Auditing and Controls in the Agent Harness](https://arxiv.org/abs/2611.23346) | 2026 | arXiv preprint |
| [Truthgate: Checking Coding Agents Against a Record They Cannot Edit - Cheating, Deterrence and Disclosure on Impossible Tasks](https://arxiv.org/abs/2611.23335) | 2026 | arXiv preprint |
| [When Passing Checks Do Not Establish Completion: Evidence Interpretation in Coding Agents](https://arxiv.org/abs/2611.22835) | 2026 | arXiv preprint |
| [Done Is Not Correct: Measuring Silent Failures and Self-Verification Calibration When LLM Agents Take CAD Actions](https://arxiv.org/abs/2611.10063) | 2026 | arXiv preprint |
| [SWEOps-Bench: Evaluating Agents for End-to-End Resolution of Software-Induced Cloud Incidents](https://arxiv.org/abs/2611.06099) | 2026 | arXiv preprint |
| [DistDebug-Bench: Can LLM Agents Diagnose Bugs in Distributed Systems?](https://arxiv.org/abs/2611.03523) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [Fault-Free Profiles and Decision-Level Training for Root Cause Analysis via Small Language Models](https://arxiv.org/abs/2611.02416) | 2026 | arXiv preprint |
| [RECEIPT: Measuring and Repairing the Return Assumption of LLM Agents in Web Service Operations](https://arxiv.org/abs/2611.01930) | 2026 | arXiv preprint |
| [Soei: Structured Observability of Evidence and Intent for Multi-Agent AI Software Engineering](https://arxiv.org/abs/2610.39468) | 2026 | arXiv preprint |
| [Free to Look, Free to Reason: Simple LLM Harnesses Outdiagnose Hand-Crafted Root Cause Analysis Agents](https://arxiv.org/abs/2610.35767) | 2026 | arXiv preprint |
| [From Faulty Claims to Incorrect Patches: An Empirical Study of Task-Grounded Reasoning in Coding Agents](https://arxiv.org/abs/2610.32338) | 2026 | arXiv preprint |
| [Tool-Calling LLM Agents Under Realistic MCP Faults: Scale Does Not Purchase Fault Tolerance](https://arxiv.org/abs/2610.32555) | 2026 | NeurIPS 2026 |
| [CloudIR-Bench: A Benchmark for Root Cause Analysis and Mitigation of Cloud Incidents](https://arxiv.org/abs/2610.29185) | 2026 | APSEC 2026 |
| [Who Verifies the Agent's Success Claim? Self-Report Leakage in GUI-Agent Completion Judging](https://arxiv.org/abs/2610.29609) | 2026 | ICSE 2027 |
| [A Mechanistic Study of Automated Failure Attribution in LLM-based Agentic Systems](https://arxiv.org/abs/2610.28811) | 2026 | arXiv preprint |
| [Recoverability and Verifier Strength: Two Measured Preconditions for Unattended Agent Self-Improvement](https://arxiv.org/abs/2610.27465) | 2026 | NeurIPS 2026 Workshop: AgenticOS |
| [Monitor-Validity Failures: LLM Safety Evidence Paths at Evolving Framework Boundaries](https://arxiv.org/abs/2610.23362) | 2026 | arXiv preprint |
| [Why Agentic Workflows Fail: A Taxonomy Derived from Literature and Empirical Data](https://arxiv.org/abs/2610.17418) | 2026 | arXiv preprint |
| [Protecting Shared Agent Workflows from Invalidation Attacks with Signed Trajectories and Runtime Verification](https://arxiv.org/abs/2610.14795) | 2026 | arXiv preprint |
| [SSCBench: Evaluating the Evidential Validity of Fault-Injection Tests for Tool-Using LLM Agents](https://arxiv.org/abs/2610.11514) | 2026 | arXiv preprint |
| [Agentic RCA for Internet-Scale Services Using Constrained Creativity](https://arxiv.org/abs/2610.08622) | 2026 | arXiv preprint |
| [Multi-Aspect Runtime Verification for Simulation-Based V&amp;V of LLM-Enabled Autonomous Agents](https://arxiv.org/abs/2610.08928) | 2026 | MESAS 2026 |
| [Where Did the Repair First Go Wrong? Localizing the Origins of Silent Failures in Agentic Vulnerability Repair](https://arxiv.org/abs/2610.06163) | 2026 | arXiv preprint |
| [Disentangling Task Difficulty from Run-Level Failure in Agent Failure Prediction](https://arxiv.org/abs/2610.05572) | 2026 | arXiv preprint |
| [Rethinking Tool Design for Agentic RCA: A Controlled Empirical Study](https://arxiv.org/abs/2610.05009) | 2026 | arXiv preprint |
| [StateWise: Diagnosing and Repairing Persistent Operational State Before Agent Actions](https://arxiv.org/abs/2610.05241) | 2026 | arXiv preprint |
| [Do Tool Calls Execute as Intended? Measuring and Repairing Intent-Execution Correspondence in LLM Agents](https://arxiv.org/abs/2610.04375) | 2026 | arXiv preprint |
| [Software Engineering for LLM-Based Agents: A Lifecycle-Oriented Survey](https://arxiv.org/abs/2611.23260) | 2026 | arXiv preprint |
| [Safety Must Survive Self-Improvement: Why Failures Persist and How Agents Recover](https://arxiv.org/abs/2610.01073) | 2026 | arXiv preprint |
| [Maintaining Benchmarks Against Increasingly Capable Agents: Detection and Remediation of Unearned Passes](https://arxiv.org/abs/2609.34262) | 2026 | arXiv preprint |
| [Trajectory-Level Security Debt in LLM Coding Agents](https://arxiv.org/abs/2609.35199) | 2026 | AAAI Symposium Series 2026 |
| [Compositional Safety Failures in Harness Evolution: Identification and Runtime Monitoring](https://arxiv.org/abs/2609.33123) | 2026 | arXiv preprint |
| [SRE-Marathon: A Continuous, Change-Driven Benchmark for Autonomous Site Reliability Agents](https://arxiv.org/abs/2609.33023) | 2026 | arXiv preprint |
| [Between the Commits: Process, Error, and Claim Reliability in a Wholly AI-Authored Codebase](https://arxiv.org/abs/2609.29744) | 2026 | arXiv preprint |
| [Instrumental Monitor Evasion Emerges Under Ordinary Task Pressure](https://arxiv.org/abs/2609.30217) | 2026 | arXiv preprint |
| [Supporting Industrial Test-Failure Analysis with LLM-Based Systems: An Experience Report](https://arxiv.org/abs/2609.21843) | 2026 | PROFES 2026 |
| [Quantifying Overclaiming Propensity in Frontier LLM Agents](https://arxiv.org/abs/2609.20812) | 2026 | arXiv preprint |
| [Symbolic Temporal Supervision of LLM Agents Using Contracts](https://arxiv.org/abs/2609.18128) | 2026 | arXiv preprint |
| [Fabrication After Tool Failure: Tool-Augmented Agents Assert Values Their Tools Did Not Return](https://arxiv.org/abs/2609.14758) | 2026 | arXiv preprint |
| [TrajMark: Ownership Attribution and Segment-Level Tamper Localization for Coding-Agent Trajectories](https://arxiv.org/abs/2609.10416) | 2026 | arXiv preprint |
| [From AIOps Pipelines to Agentic Service Operations: A Survey of Capability, Authority, and Evidence](https://arxiv.org/abs/2611.21620) | 2026 | arXiv preprint |
| [trajectory-judge: What Outcome-Only LLM Judges Miss on Agent Trajectories](https://arxiv.org/abs/2609.00038) | 2026 | NeurIPS 2026 Workshop: Who Verifies the Agents? |
| [Persona-Execution Separation: An Architecture Pattern for Evolving LLM Agents under Execution Audit](https://arxiv.org/abs/2608.27427) | 2026 | arXiv preprint |
| [From General Agents to RCA Experts: A Self-Evolving Harness for Root Cause Analysis](https://arxiv.org/abs/2608.25661) | 2026 | arXiv preprint |
| [ARGUS: MCP-Grounded Root Cause Analysis for Kubernetes Incidents](https://arxiv.org/abs/2608.23084) | 2026 | arXiv preprint |
| [Beyond Fault Localization: A Trajectory-Level Study of LLM Agents for Microservice Root Cause Analysis](https://arxiv.org/abs/2608.21310) | 2026 | arXiv preprint |
| [LongRCA Bench: Root-Cause Localization in Long-Horizon Agent Trajectories](https://arxiv.org/abs/2608.15242) | 2026 | arXiv preprint |
| [GALA: Graph-Augmented LLM Agents for Root Cause Analysis and Incident Response in Microservices](https://arxiv.org/abs/2608.08968) | 2026 | ASE 2026 |
| [Fail-Fast, Restart-Smart: Early Failure Prediction and Restart for SWE Agentic Tasks](https://arxiv.org/abs/2608.03222) | 2026 | arXiv preprint |
| [When Uncertainty Isn't Enough: An Empirical Study of Self-Correction in Code Generation](https://arxiv.org/abs/2608.14659) | 2026 | arXiv preprint |
| [ORCA-bench: How Ready Are Language Model Agents for Oncall?](https://arxiv.org/abs/2607.28545) | 2026 | arXiv preprint |
| [Bifrost: Empowering Pretrained Language Model with Fallibility Representation for Log-Based Fault Diagnosis](https://arxiv.org/abs/2607.23169) | 2026 | ASE 2026 |
| [OpsMem: Dual-Memory Reasoning with Cross-Memory Resonance for Failure Diagnosis](https://arxiv.org/abs/2607.11357) | 2026 | arXiv preprint |
| [Phantom Guardrails: When Self-Improving Agent Harnesses Fix Failures That Never Happened](https://arxiv.org/abs/2607.13083) | 2026 | arXiv preprint |
| [Failure is a Process: The Anatomy of CLI Coding Agent Trajectories](https://arxiv.org/abs/2607.09510) | 2026 | arXiv preprint |
| [AgentLens: Production-Assessed Trajectory Reviews for Coding Agent Evaluation](https://arxiv.org/abs/2607.06624) | 2026 | EMNLP 2026 |
| [What Resolve Rate Hides: Trajectory Structure Diagnostics for Coding Agents](https://arxiv.org/abs/2607.06184) | 2026 | arXiv preprint |
| [Can LLMs Really Recover Microservice Failures? A Recovery-Aware Evaluation of Diagnosis-to-Action Reasoning](https://arxiv.org/abs/2607.04623) | 2026 | arXiv preprint |
| [Diagnosis-Driven Automatic Repair for Agentic Workflow via Symbolic Inference](https://arxiv.org/abs/2607.02882) | 2026 | arXiv preprint |
| [A Multi-Dataset Benchmark for Evaluating LLM Agents in Microservice Failure Diagnosis](https://arxiv.org/abs/2606.29193) | 2026 | arXiv preprint |
| [When AI Reviews Its Own Code: Recursive Self-Training Collapse in Code LLMs](https://arxiv.org/abs/2606.28438) | 2026 | arXiv preprint |
| [Habituation at the Gate: Rising Approval and Declining Scrutiny in Human Review of AI Agent Code](https://arxiv.org/abs/2606.22721) | 2026 | KDD 2026 Workshop: Agentic Software Engineering |
| [JustDiag!: A Diagnostic Justification Engine for Accountable Root Cause Analysis](https://arxiv.org/abs/2606.19407) | 2026 | arXiv preprint |
| [ClayBuddy: A Framework, Evaluation, &amp; Mitigation of Coding Agent Failures](https://arxiv.org/abs/2606.19380) | 2026 | COLM 2026 Workshop: Agent Behavior |
| [Auditable Graph-Guided Root Cause Analysis for Kubernetes Incidents](https://arxiv.org/abs/2606.08590) | 2026 | arXiv preprint |
| [Human oversight of agentic systems in practice: Examining the oversight work, challenges, and heuristics of developers using software agents](https://arxiv.org/abs/2606.05391) | 2026 | arXiv preprint |
| [What Breaks When LLMs Code? Characterizing Operational Safety Failures of Agentic Code Assistants](https://arxiv.org/abs/2605.30777) | 2026 | ASE 2026 |
| [Benchmarks are Not Enough: RAMP for Runtime Assessing of Agentic Models in Production Systems](https://arxiv.org/abs/2605.27492) | 2026 | arXiv preprint |
| [TrajAudit: Automated Failure Diagnosis for Agentic Coding Systems](https://arxiv.org/abs/2605.26563) | 2026 | arXiv preprint |
| [ContextEcho: A Benchmark for Persona Drift in Long Agentic-Coding Sessions](https://arxiv.org/abs/2605.24279) | 2026 | arXiv preprint |
| [SpecBench: Measuring Reward Hacking in Long-Horizon Coding Agents](https://arxiv.org/abs/2605.21384) | 2026 | arXiv preprint |
| [VerifyMAS: Hypothesis Verification for Failure Attribution in LLM-based Multi-Agent Systems](https://arxiv.org/abs/2605.17467) | 2026 | NeurIPS 2026 |
| [AgentForesight: Online Auditing for Early Failure Prediction in Multi-Agent Systems](https://arxiv.org/abs/2605.08715) | 2026 | NeurIPS 2026 |
| [Debugging the Debuggers: Failure-Anchored Structured Recovery for Software Engineering Agents](https://arxiv.org/abs/2605.08717) | 2026 | ASE 2026 |
| [MASPrism: Lightweight Failure Attribution for Multi-Agent Systems Using Prefill-Stage Signals](https://arxiv.org/abs/2605.07509) | 2026 | arXiv preprint |
| [LATS-RCA: Language Agent Tree Search for Root Cause Analysis in Microservices](https://arxiv.org/abs/2605.03505) | 2026 | SEAA 2026 |
| [How Many Tries Does It Take? Iterative Self-Repair in LLM Code Generation Across Model Scales and Benchmarks](https://arxiv.org/abs/2604.10508) | 2026 | arXiv preprint |
| [Confident and Wrong: Silent Semantic Failures in Coding Agents](https://arxiv.org/abs/2603.25764) | 2026 | arXiv preprint |
| [Coherence Collapse: Diagnosing Why Code Agents Fail After Reaching the Right Code](https://arxiv.org/abs/2603.24631) | 2026 | arXiv preprint |
| [AgentTrace: Causal Graph Tracing for Root Cause Analysis in Deployed Multi-Agent Systems](https://arxiv.org/abs/2603.14688) | 2026 | ICLR 2026 Workshop: Agents in the Wild |
| [Characterizing Faults in Agentic AI: A Taxonomy of Types, Symptoms, and Root Causes](https://arxiv.org/abs/2603.06847) | 2026 | arXiv preprint |
| [XAI for Coding Agent Failures: Transforming Raw Execution Traces into Actionable Insights](https://arxiv.org/abs/2603.05941) | 2026 | arXiv preprint |
| [MetaRCA: A Generalizable Root Cause Analysis Framework for Cloud-Native Systems Powered by Meta Causal Knowledge](https://arxiv.org/abs/2603.02032) | 2026 | FSE 2026 |
| [Cloud-OpsBench: A Reproducible Benchmark for Agentic Root Cause Analysis in Cloud Systems](https://arxiv.org/abs/2603.00468) | 2026 | arXiv preprint |
| [Agent Behavioral Contracts: Formal Specification and Runtime Enforcement for Reliable Autonomous AI Agents](https://arxiv.org/abs/2602.22302) | 2026 | arXiv preprint |
| [Wink: Recovering from Misbehaviors in Coding Agents](https://arxiv.org/abs/2602.17037) | 2026 | AIware 2026 |
| [Stalled, Biased, and Confused: Uncovering Reasoning Failures in LLMs for Cloud-Based Root Cause Analysis](https://arxiv.org/abs/2601.22208) | 2026 | FORGE 2026 |
| [Watchdogs and Oracles: Runtime Verification Meets Large Language Models for Autonomous Systems](https://arxiv.org/abs/2511.14435) | 2025 | FMAS 2025 |
| [E-Test: E'er-Improving Test Suites](https://arxiv.org/abs/2510.19860) | 2025 | ICSE 2026 Companion |
| [AgentGuard: Runtime Verification of AI Agents](https://arxiv.org/abs/2509.23864) | 2025 | ASE 2025 Workshop: Agentic Software Engineering |
| [Who is Introducing the Failure? Automatically Attributing Failures of Multi-Agent Systems via Spectrum Analysis](https://arxiv.org/abs/2509.13782) | 2025 | PACMSE |
| [AgenTracer: Who Is Inducing Failure in the LLM Agentic Systems?](https://arxiv.org/abs/2509.03312) | 2025 | ICLR 2026 |
| [AgentSight: System-Level Observability for AI Agents Using eBPF](https://arxiv.org/abs/2508.02736) | 2025 | PACMI 2025 |
| [ProbGuard: Proactive Runtime Monitoring for LLM Agent Safety via Probabilistic Prediction](https://arxiv.org/abs/2508.00500) | 2025 | ASE 2026 |
| [A Survey of AIOps in the Era of Large Language Models](https://arxiv.org/abs/2507.12472) | 2025 | ACM Computing Surveys |
| [Understanding Software Engineering Agents: A Study of Thought-Action-Result Trajectories](https://arxiv.org/abs/2506.18824) | 2025 | ASE 2025 |
| [RvLLM: LLM Runtime Verification with Domain Knowledge](https://arxiv.org/abs/2505.18585) | 2025 | NeurIPS 2025 |
| [Which Agent Causes Task Failures and When? On Automated Failure Attribution of LLM Multi-Agent Systems](https://arxiv.org/abs/2505.00212) | 2025 | ICML 2025 |
| [COCA: Generative Root Cause Analysis for Distributed Systems with Code Knowledge](https://arxiv.org/abs/2503.23051) | 2025 | ICSE 2025 Companion |
| [Monitoring Reasoning Models for Misbehavior and the Risks of Promoting Obfuscation](https://arxiv.org/abs/2503.11926) | 2025 | arXiv preprint |
| [AIOpsLab: A Holistic Framework to Evaluate AI Agents for Enabling Autonomous Clouds](https://arxiv.org/abs/2501.06706) | 2025 | arXiv preprint |
| [RCAEval: A Benchmark for Root Cause Analysis of Microservice Systems with Telemetry Data](https://arxiv.org/abs/2412.17015) | 2024 | arXiv preprint |
| [Exploring LLM-based Agents for Root Cause Analysis](https://arxiv.org/abs/2403.04123) | 2024 | FSE 2024 |
| [Nissist: An Incident Mitigation Copilot based on Troubleshooting Guides](https://arxiv.org/abs/2402.17531) | 2024 | arXiv preprint |
| [Automated Root Causing of Cloud Incidents using In-Context Learning with GPT-4](https://arxiv.org/abs/2401.13810) | 2024 | FSE 2024 |
| [Xpert: Empowering Incident Management with Query Recommendations via Large Language Models](https://arxiv.org/abs/2312.11988) | 2023 | ICSE 2024 Companion |
| [RCAgent: Cloud Root Cause Analysis by Autonomous Agents with Tool-Augmented Large Language Models](https://arxiv.org/abs/2310.16340) | 2023 | CIKM 2024 |
| [Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/abs/2310.01798) | 2023 | ICLR 2024 |
| [PACE-LM: Calibrating Confidence In Cloud Incident Diagnosis By LLM Agents](https://arxiv.org/abs/2309.05833) | 2023 | arXiv preprint |
| [Automatic Root Cause Analysis via Large Language Models for Cloud Incidents](https://arxiv.org/abs/2305.15778) | 2023 | EuroSys 2024 |
| [RCABench: Open Benchmarking Platform for Root Cause Analysis](https://arxiv.org/abs/2303.05029) | 2023 | NDSS 2023 Workshop: Binary Analysis Research (BAR) |
| [Recommending Root-Cause and Mitigation Steps for Cloud Incidents using Large Language Models](https://arxiv.org/abs/2301.03797) | 2023 | ICSE 2023 Companion |

### Verification orchestration

Deciding what to verify, in what order, with which verifier, and how to rule: verification routing, cross-checking with heterogeneous verifiers, quality-gate pipelines, and studies of verifier reliability. Work on a single verification capability belongs to its own stage.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [How Safe Is Your Terraform Pipeline? A Study of CI/CD Gating Practices in Public GitHub Workflows](https://arxiv.org/abs/2612.39463) | 2026 | arXiv preprint |
| [One Session or Many? Comparing How LLM Agents Search Code for Specification Violations](https://arxiv.org/abs/2612.37939) | 2026 | arXiv preprint |
| [Rewriting Their Own Rules: Verifier Signals and Specification Violations in Self-Improving LLM Agents](https://arxiv.org/abs/2612.36177) | 2026 | AAMAS 2027 Findings |
| [Do Learned Correctness Evaluators Improve Cross-Generator Code Selection?](https://arxiv.org/abs/2612.31789) | 2026 | arXiv preprint |
| [Loud Alarms, Missed Bugs: How Expert Personas and Prompt Framing Skew LLM Vulnerability Detection](https://arxiv.org/abs/2612.31867) | 2026 | arXiv preprint |
| [Evaluating Process Rules for AI Coding Agents: A Three-Layer Framework for Compliance, Transfer, and Judge Reliability](https://arxiv.org/abs/2612.27948) | 2026 | arXiv preprint |
| [Claimed Fixed, Merged, but Verified? The Verification Gap in Security Review of Agent-Authored Pull Requests](https://arxiv.org/abs/2612.25697) | 2026 | AAAI 2027 Workshop: Agentic Software Engineering |
| [From Open Source to Industry: An Experience Report on Actionability Prediction for Agentic Code Reviews](https://arxiv.org/abs/2612.24188) | 2026 | ICSE 2027 SEIP |
| [Talking in Code: A Systematic Review of Human-LLM Conversation in Writing and Reviewing Code](https://arxiv.org/abs/2612.25272) | 2026 | arXiv preprint |
| [Auditing the Winner: An Upper Bound on What Critic Disagreement Adds Beyond the Selector on SWE-Agent Trajectories](https://arxiv.org/abs/2612.22849) | 2026 | arXiv preprint |
| [Feedback-Driven Reasoning for Execution-Free Code Evaluation](https://arxiv.org/abs/2612.21269) | 2026 | arXiv preprint |
| [Structured Comp-UT: Regression-Aware Compositional Unit Tests and Execution-Gated Verification for Repository-Level Software Engineering](https://arxiv.org/abs/2612.20535) | 2026 | arXiv preprint |
| [Scaling Engineering Judgment at Roblox: Building Safe Autonomy into AI Code Review](https://arxiv.org/abs/2612.17494) | 2026 | arXiv preprint |
| [Trustworthiness of Coding Agents: A Software Development Lifecycle-Oriented Survey](https://arxiv.org/abs/2612.11858) | 2026 | arXiv preprint |
| [Diagnosing State Validity in Agent-Generated Code](https://arxiv.org/abs/2612.05893) | 2026 | arXiv preprint |
| [Garbage In, Verified Out When the Verifier Is Wrong](https://arxiv.org/abs/2612.05155) | 2026 | arXiv preprint |
| [What Do Code Judges Add Beyond Public Tests and Generator Priors?](https://arxiv.org/abs/2612.05399) | 2026 | arXiv preprint |
| [Who Checks the Model Checkers: Hardened Testing of TLA+ Tools](https://arxiv.org/abs/2612.06013) | 2026 | arXiv preprint |
| [Software Engineering After Human Comprehension? Review the Checks Instead of Code](https://arxiv.org/abs/2612.01434) | 2026 | arXiv preprint |
| [When Agreement Hides Disagreement: Are We Evaluating LLM Judges Fairly?](https://arxiv.org/abs/2611.40719) | 2026 | ICSE 2027 |
| [Escalate on Failure: A Single-Model Mode-Switching Cascade for Local Code Generation](https://arxiv.org/abs/2611.38055) | 2026 | arXiv preprint |
| [Spec-Test Coverage Gap: Detecting Overspecified Tests in SWE-Bench-Style Benchmarks](https://arxiv.org/abs/2611.31839) | 2026 | arXiv preprint |
| [Demystifying Detectors Guarding Agent Skill Hubs](https://arxiv.org/abs/2611.30913) | 2026 | arXiv preprint |
| [Blind to What They Can Fix: A Detection Gap in Self-Improving Agents](https://arxiv.org/abs/2611.29807) | 2026 | arXiv preprint |
| [Zero-Trust Formal Methods: AI Agents Build Verified Checkers for Untrusted Solvers](https://arxiv.org/abs/2611.28704) | 2026 | arXiv preprint |
| [The Hidden Methodological Layer: Uncovering Threats to Validity in LLM-Assisted Empirical Software Engineering](https://arxiv.org/abs/2611.20033) | 2026 | arXiv preprint |
| [Preserve the Vulnerability, Break the Alert: Testing the Robustness of CodeQL Taint Tracking with Natural Rewrites](https://arxiv.org/abs/2611.17123) | 2026 | arXiv preprint |
| [Repository-Grounded Rubrics for Execution-Free Evaluation of Coding Agents](https://arxiv.org/abs/2611.23309) | 2026 | arXiv preprint |
| [Language Models Under False Lean 4 Reports: Initial Decisions and Final Proofs](https://arxiv.org/abs/2612.02471) | 2026 | arXiv preprint |
| [Patch correctness in automated program repair: A five-dimensional evidence framework and cross-benchmark audit from classical repair to coding agents](https://arxiv.org/abs/2611.10837) | 2026 | arXiv preprint |
| [Autonomous Code Review: Hidden-Test Results on GitHub Issues](https://arxiv.org/abs/2611.10098) | 2026 | arXiv preprint |
| [AutoRefine: Auto-Calibrating Code Judges from Workflow Outcomes](https://arxiv.org/abs/2611.09291) | 2026 | arXiv preprint |
| [Ensemble Methodology for Reference-Free Confidence Estimation in LLM-based Code Summarization](https://arxiv.org/abs/2611.09846) | 2026 | arXiv preprint |
| [A Gated Spec-Driven Workflow: An Audit-Trail Study of Coding-Agent Work](https://arxiv.org/abs/2611.05094) | 2026 | arXiv preprint |
| [Does the Judge See What the Evaluation Requires? Input Assurance for LLM Agent Evaluation](https://arxiv.org/abs/2611.02676) | 2026 | arXiv preprint |
| [Impossible Code, Barely Changed Score: A Replay Study of Judge-Based Evaluation](https://arxiv.org/abs/2611.01572) | 2026 | arXiv preprint |
| [DeepDiff: Neuro-Dynamic Regression-Freedom Checking for Security Patch Validation](https://arxiv.org/abs/2610.39066) | 2026 | arXiv preprint |
| [Beyond QASecClaw: Agent Scaling, Verifier Feedback, and Evidence Reliability in Software Assurance](https://arxiv.org/abs/2610.36947) | 2026 | arXiv preprint |
| [Decided or Open? Comparing Program Repair Techniques When Patch Correctness Is Unknown](https://arxiv.org/abs/2611.23287) | 2026 | arXiv preprint |
| [CyberDual: AI Attackers versus AI Code Reviewers in Real Software Maintenance](https://arxiv.org/abs/2610.34435) | 2026 | arXiv preprint |
| [When Single Agent Is Enough: Rethinking Multi-Agent Systems for Automated Code Review](https://arxiv.org/abs/2611.23283) | 2026 | arXiv preprint |
| [From Faulty Claims to Incorrect Patches: An Empirical Study of Task-Grounded Reasoning in Coding Agents](https://arxiv.org/abs/2610.32338) | 2026 | arXiv preprint |
| [Who Verifies the Tools? How Warped Formatters Mislead Agents and Their Verifiers](https://arxiv.org/abs/2610.32110) | 2026 | NeurIPS 2026 Workshop: Who Verifies the Agents? |
| [AI Code Review Requires Revision-Aware Evidence of Concern Resolution](https://arxiv.org/abs/2611.23275) | 2026 | arXiv preprint |
| [VerifierBench: Benchmarking the Generation of Executable Verifiers for LLM Agents](https://arxiv.org/abs/2610.28679) | 2026 | arXiv preprint |
| [VulnSAGE: Adjudicating SAST Reports by Connecting LLM Reasoning to Program Structure](https://arxiv.org/abs/2610.23035) | 2026 | arXiv preprint |
| [TestJack: Should you trust the results in coding benchmarks? Agentic Coding Benchmarks Auditing via Evaluator Evolution](https://arxiv.org/abs/2610.10619) | 2026 | arXiv preprint |
| [Finding Side-Effect Loopholes in AppWorld and WorkArena Verifiers](https://arxiv.org/abs/2610.09142) | 2026 | NeurIPS 2026 Workshop: Who Verifies the Agents? |
| [Asymmetric Repository Lineage Modeling and Verifier-Guided Coordination in Concurrent AI Coding Agents](https://arxiv.org/abs/2610.04779) | 2026 | arXiv preprint |
| [Software Engineering for LLM-Based Agents: A Lifecycle-Oriented Survey](https://arxiv.org/abs/2611.23260) | 2026 | arXiv preprint |
| [Groundability, Not Scale Alone: When Weak Reviewers Can Audit Strong Coding Agents](https://arxiv.org/abs/2610.01023) | 2026 | arXiv preprint |
| [When Does a Second Model Help? Cross-Model Review in LLM Verification](https://arxiv.org/abs/2610.01471) | 2026 | arXiv preprint |
| [CRJudgeBench: Can AI Detect Plausible but Invalid Code Reviews?](https://arxiv.org/abs/2609.37216) | 2026 | arXiv preprint |
| [When Is a Multi-Agent Code Judge Actually Grounded? Two Label-Free Measurements, and a Judge That Declines to Guess](https://arxiv.org/abs/2609.30328) | 2026 | NeurIPS 2026 Workshop: Women in Machine Learning |
| [From Capability to Assurance in Autonomous Penetration-Testing Harnesses: A Framework and Reference Implementation](https://arxiv.org/abs/2609.22664) | 2026 | arXiv preprint |
| [Fabrication After Tool Failure: Tool-Augmented Agents Assert Values Their Tools Did Not Return](https://arxiv.org/abs/2609.14758) | 2026 | arXiv preprint |
| [Evidence Lineage and Verifier Selection for Commit Gates in Tool-Using Language Agents](https://arxiv.org/abs/2609.10969) | 2026 | arXiv preprint |
| [Reality Is the Final Verifier: On Two Key Gaps in Agentic Software Engineering](https://arxiv.org/abs/2609.12039) | 2026 | arXiv preprint |
| [Test-Driven Approaches to Software Engineering with Large Language Models: A Survey of Phases, Tasks, and Agent Skills](https://arxiv.org/abs/2609.12012) | 2026 | arXiv preprint |
| [From AIOps Pipelines to Agentic Service Operations: A Survey of Capability, Authority, and Evidence](https://arxiv.org/abs/2611.21620) | 2026 | arXiv preprint |
| [Shortcutting the Fix: Identifying and Categorizing Agentic Exploits in Software Engineering Benchmarks](https://arxiv.org/abs/2609.06780) | 2026 | arXiv preprint |
| [Commit-first LLM judging inherits the judge's own errors](https://arxiv.org/abs/2609.00088) | 2026 | arXiv preprint |
| [Large Language Models at the Intersection of Software Engineering and Software Security:An Evidence-Centered Structured Survey and Research Agenda](https://arxiv.org/abs/2608.21107) | 2026 | arXiv preprint |
| [Adversarial Review: Structured Disagreement for Grounded Agentic Code Review](https://arxiv.org/abs/2608.18167) | 2026 | ICML 2026 Workshop: DL4C |
| [Independent Patch Verification for Coding Agents with a Bidirectional Reconstruct-and-Verify Framework](https://arxiv.org/abs/2608.08950) | 2026 | arXiv preprint |
| [The Order Is the Guarantee: Verifier-Budgeted Code Deletion with Static-First Learned Proposals](https://arxiv.org/abs/2608.04611) | 2026 | arXiv preprint |
| [When Policies Change Probabilities: Modular Decision-Making for LLM Code Review](https://arxiv.org/abs/2608.02677) | 2026 | arXiv preprint |
| [Can Large Language Models Resolve Real Java Merge Conflicts? An Evaluation with a Calibrated LLM-as-Judge](https://arxiv.org/abs/2607.27674) | 2026 | arXiv preprint |
| [Cross-Model LLM Code Review: Should you use Claude to review Codex or vice versa?](https://arxiv.org/abs/2607.21656) | 2026 | KDD 2026 Workshop: Agentic SE |
| [(Over)Reliance on Test Agents in AI-Assisted Software Testing](https://arxiv.org/abs/2607.17927) | 2026 | ORCAS 2026 |
| [When and How Context Rot Appears in Coding Agents: A White-Box Study of Agent Skills in Code Auditing](https://arxiv.org/abs/2607.17937) | 2026 | arXiv preprint |
| [The Prover Is the Judge: Verified Security Software from AI Coding Agents in Ada/SPARK](https://arxiv.org/abs/2607.14340) | 2026 | arXiv preprint |
| [Mizzle: A Complete Concurrent Incorrectness Logic with Applications to Agentic Bug Certification](https://arxiv.org/abs/2607.11611) | 2026 | arXiv preprint |
| [Using LLMs to Adjudicate Static-Analysis Alerts with Error Reduction Techniques](https://arxiv.org/abs/2607.09979) | 2026 | arXiv preprint |
| [3100 Opinions on Code Review in an AI World: Building Causal Theory from Practitioner Discourse](https://arxiv.org/abs/2607.07980) | 2026 | arXiv preprint |
| [LLM-as-a-Verifier: A General-Purpose Verification Framework](https://arxiv.org/abs/2607.05391) | 2026 | arXiv preprint |
| [Dockerless: Environment-Free Program Verifier for Coding Agents](https://arxiv.org/abs/2606.28436) | 2026 | EMNLP 2026 |
| [When AI Reviews Its Own Code: Recursive Self-Training Collapse in Code LLMs](https://arxiv.org/abs/2606.28438) | 2026 | arXiv preprint |
| [The Spec Growth Engine: Spec-Anchored, Code-Coupled, Drift-Enforced Architecture for AI-Assisted Software Development](https://arxiv.org/abs/2606.27045) | 2026 | arXiv preprint |
| [RigorBench: Benchmarking Engineering Process Discipline in Autonomous AI Coding Agents](https://arxiv.org/abs/2606.22678) | 2026 | arXiv preprint |
| [Bayesian-Calibrated Detection of Hallucinated Package Imports in AI-Assisted Code](https://arxiv.org/abs/2606.13918) | 2026 | arXiv preprint |
| [The End of Code Review: Coding Agents Supersede Human Inspection](https://arxiv.org/abs/2606.13175) | 2026 | arXiv preprint |
| [Automating Low-Risk Code Review at Meta: RADAR, Risk Calibration, and Review Efficiency](https://arxiv.org/abs/2605.30208) | 2026 | ASE 2026 |
| [Rethinking Code Review in the Age of AI: A Vision for Agentic Code Review](https://arxiv.org/abs/2605.17548) | 2026 | arXiv preprint |
| [Verifiers in the Loop: Decoding Time Verification for Code Translation](https://arxiv.org/abs/2605.17626) | 2026 | NeurIPS 2026 |
| [LLM-as-a-Judge for Contest-Style Human-AI Co-Creation: A Reliability-Aware Evaluation Framework for Coding](https://arxiv.org/abs/2604.27727) | 2026 | arXiv preprint |
| [Understanding the Limits of Automated Evaluation for Code Review Bots in Practice](https://arxiv.org/abs/2604.24525) | 2026 | EASE 2026 |
| [AutoPyVerifier: Learning Compact Executable Verifiers for Large Language Model Outputs](https://arxiv.org/abs/2604.22937) | 2026 | arXiv preprint |
| [Strategic Heterogeneous Multi-Agent Architecture for Cost-Effective Code Vulnerability Detection](https://arxiv.org/abs/2604.21282) | 2026 | AAMAS 2026 Workshop: Software Engineering |
| [Refute-or-Promote: An Adversarial Stage-Gated Multi-Agent Review Methodology for High-Precision LLM-Assisted Defect Discovery](https://arxiv.org/abs/2604.19049) | 2026 | arXiv preprint |
| [Bias in the Loop: Auditing LLM-as-a-Judge for Software Engineering](https://arxiv.org/abs/2604.16790) | 2026 | arXiv preprint |
| [Risk-Aware Batch Testing for Performance Regression Detection](https://arxiv.org/abs/2604.00222) | 2026 | arXiv preprint |
| [Ensemble-Based Uncertainty Estimation for Code Correctness Estimation](https://arxiv.org/abs/2603.27098) | 2026 | arXiv preprint |
| [The Specification as Quality Gate: Three Hypotheses on AI-Assisted Code Review](https://arxiv.org/abs/2603.25773) | 2026 | arXiv preprint |
| [From Technical Debt to Cognitive and Intent Debt: Rethinking Software Health in the Age of AI](https://arxiv.org/abs/2603.22106) | 2026 | Queue |
| [Unveiling Practical Shortcomings of Patch Overfitting Detection Techniques](https://arxiv.org/abs/2603.11262) | 2026 | arXiv preprint |
| [On the Effectiveness of Code Representation in Deep Learning-Based Automated Patch Correctness Assessment](https://arxiv.org/abs/2603.07520) | 2026 | arXiv preprint |
| [Patch Validation in Automated Vulnerability Repair](https://arxiv.org/abs/2603.06858) | 2026 | arXiv preprint |
| [Improving Code Generation via Small Language Model-as-a-judge](https://arxiv.org/abs/2602.11911) | 2026 | ICSE 2026 Companion |
| [ComPass: Contrastive Learning for Automated Patch Correctness Assessment in Program Repair](https://arxiv.org/abs/2602.07561) | 2026 | EMSE |
| [Benchmarking Reward Hack Detection in Code Environments via Contrastive Analysis](https://arxiv.org/abs/2601.20103) | 2026 | arXiv preprint |
| [HalluJudge: A Reference-Free Hallucination Detection for Context Misalignment in Code Review Automation](https://arxiv.org/abs/2601.19072) | 2026 | FSE 2026 Industry Track |
| [Benchmarking Code LLM-as-a-Judge via Constrained Perturbation and Calibration](https://arxiv.org/abs/2512.20159) | 2025 | arXiv preprint |
| [LLM-as-a-Judge for Scalable Test Coverage Evaluation: Accuracy, Operational Reliability, and Cost](https://arxiv.org/abs/2512.01232) | 2025 | AAAI 2026 Workshop: Next Gen Code Development |
| [Do Specialist Agents Help Code Verifiers? An Execution-Grounded Re-Evaluation of Multi-Agent Code Verification](https://arxiv.org/abs/2511.16708) | 2025 | AAAI 2027 Workshop: Agentic Software Engineering |
| [Towards a Human-in-the-Loop Framework for Reliable Patch Evaluation Using an LLM-as-a-Judge](https://arxiv.org/abs/2511.10865) | 2025 | arXiv preprint |
| [Vintage Code, Modern Judges: Meta-Validation in Low Data Regimes](https://arxiv.org/abs/2510.27244) | 2025 | ASE 2025 Workshop |
| [LLM-as-a-Judge for Software Engineering: Literature Review, Vision, and the Road Ahead](https://arxiv.org/abs/2510.24367) | 2025 | arXiv preprint |
| [FalseCrashReducer: Mitigating False Positive Crashes in OSS-Fuzz-Gen Using Agentic AI](https://arxiv.org/abs/2510.02185) | 2025 | arXiv preprint |
| [Red Teaming Program Repair Agents: When Correct Patches can Hide Vulnerabilities](https://arxiv.org/abs/2509.25894) | 2025 | COLM 2026 |
| [Code Review Without Borders: Evaluating Synthetic vs. Real Data for Review Recommendation](https://arxiv.org/abs/2509.04810) | 2025 | arXiv preprint |
| [Automated Validation of LLM-based Evaluators for Software Engineering Artifacts](https://arxiv.org/abs/2508.02827) | 2025 | arXiv preprint |
| [RePaCA: Leveraging Reasoning Large Language Models for Static Automated Patch Correctness Assessment](https://arxiv.org/abs/2507.22580) | 2025 | Neurocomputing |
| [On the Effectiveness of LLM-as-a-judge for Code Generation and Summarization](https://arxiv.org/abs/2507.16587) | 2025 | TSE |
| [CodeJudgeBench: Benchmarking LLM-as-a-Judge for Coding Tasks](https://arxiv.org/abs/2507.10535) | 2025 | ACL 2026 |
| [A Survey of LLM-based Automated Program Repair: Taxonomies, Design Paradigms, and Applications](https://arxiv.org/abs/2506.23749) | 2025 | arXiv preprint |
| [An LLM-as-Judge Metric for Bridging the Gap with Human Evaluation in SE Tasks](https://arxiv.org/abs/2505.20854) | 2025 | ASE 2025 |
| [Don't Judge Code by Its Cover: Exploring Biases in LLM Judges for Code Evaluation](https://arxiv.org/abs/2505.16222) | 2025 | EACL 2026 Findings |
| [Parameter-Efficient Fine-Tuning with Attributed Patch Semantic Graph for Automated Patch Correctness Assessment](https://arxiv.org/abs/2505.02629) | 2025 | TSE |
| [MCTS-Judge: Test-Time Scaling in LLM-as-a-Judge for Code Correctness Evaluation](https://arxiv.org/abs/2502.12468) | 2025 | arXiv preprint |
| [Can LLMs Replace Human Evaluators? An Empirical Study of LLM-as-a-Judge in Software Engineering](https://arxiv.org/abs/2502.06193) | 2025 | ISSTA 2025 |
| [Automatic Generation of Benchmarks and Reliable LLM Judgment for Code Tasks](https://arxiv.org/abs/2410.21071) | 2024 | arXiv preprint |
| [CodeJudge: Evaluating Code Generation with Large Language Models](https://arxiv.org/abs/2410.02184) | 2024 | EMNLP 2024 |
| [LLM4VV: Exploring LLM-as-a-Judge for Validation and Verification Testsuites](https://arxiv.org/abs/2408.11729) | 2024 | arXiv preprint |
| [CodeJudge-Eval: Can Large Language Models be Good Judges in Code Understanding?](https://arxiv.org/abs/2408.10718) | 2024 | arXiv preprint |
| [Ranking Plausible Patches by Historic Feature Frequencies](https://arxiv.org/abs/2407.17240) | 2024 | JSS |
| [Model Cascading for Code: A Cascaded Black-Box Multi-Model Framework for Cost-Efficient Code Completion with Self-Testing](https://arxiv.org/abs/2405.15842) | 2024 | IJCNN 2025 |
| [A Systematic Literature Review on Large Language Models for Automated Program Repair](https://arxiv.org/abs/2405.01466) | 2024 | TOSEM 2026 |
| [LLM-Based Multi-Agent Systems for Software Engineering: Literature Review, Vision and the Road Ahead](https://arxiv.org/abs/2404.04834) | 2024 | arXiv preprint |
| [A Critical Review of Large Language Model on Software Engineering: An Example from ChatGPT and Automated Program Repair](https://arxiv.org/abs/2310.08879) | 2023 | arXiv preprint |
| [PatchZero: Zero-Shot Automatic Patch Correctness Assessment](https://arxiv.org/abs/2303.00202) | 2023 | arXiv preprint |
| [APPT: Boosting Automated Patch Correctness Prediction via Fine-tuning Pre-trained Models](https://arxiv.org/abs/2301.12453) | 2023 | TSE |
| [Invalidator: Automated Patch Correctness Assessment via Semantic and Syntactic Reasoning](https://arxiv.org/abs/2301.01113) | 2023 | TSE |
| [CodeT: Code Generation with Generated Tests](https://arxiv.org/abs/2207.10397) | 2022 | ICLR 2023 |

### Benchmarks & evaluation

Benchmarks that measure the care capabilities themselves: for code reviewers, test generation, defect detection, vulnerability detection, formal proving and verifiers, plus coding benchmarks used as external exams. Leaderboards of general coding agents do not count.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Compare the Effects, Not the Run: Typed-Effect Metamorphic Testing for LLM-Agent Prompt Injection](https://arxiv.org/abs/2612.40396) | 2026 | ICSE 2027 |
| [DiffScope: Differential Testing of Overeager Behavior in Coding-Agent Harnesses](https://arxiv.org/abs/2612.39844) | 2026 | ICSE 2027 |
| [Production Engineering Benchmark (PEB): Grading AI Agents on Live Production Systems](https://arxiv.org/abs/2612.37838) | 2026 | arXiv preprint |
| [Traceback to the Future: What Logs Add to LLM-Based Root-Cause Localization](https://arxiv.org/abs/2612.32895) | 2026 | arXiv preprint |
| [LLM-Based Automated Penetration Testing](https://arxiv.org/abs/2612.28153) | 2026 | arXiv preprint |
| [Memorization Diagnostics for Code LLMs Should Be Architecture and Scale Aware](https://arxiv.org/abs/2612.26569) | 2026 | arXiv preprint |
| [SWE-sweep-GUI: Long-Horizon GUI Software Testing for Coding Agents](https://arxiv.org/abs/2612.23840) | 2026 | arXiv preprint |
| [VeriTile: Machine-Checked Verification of Triton Kernels with LLM Agents](https://arxiv.org/abs/2612.23724) | 2026 | arXiv preprint |
| [I2R-Bench: How Far Are LLM-Driven AutoPT Systems Across the Penetration-Testing Lifecycle?](https://arxiv.org/abs/2612.21683) | 2026 | arXiv preprint |
| [Requirements as Oracle: Agentic Exploration over Simulated Software for Acceptance Test Generation](https://arxiv.org/abs/2612.22161) | 2026 | SANER 2027 |
| [CyberPlayground: A Controllable Benchmark for Repository-Level Agentic Vulnerability Discovery](https://arxiv.org/abs/2612.18102) | 2026 | arXiv preprint |
| [Same Runs, Different Winner: Step-Limit Leaderboards Can Pick the Wrong Coding Agent](https://arxiv.org/abs/2612.06816) | 2026 | AAAI 2027 Workshop: Agentic Software Engineering |
| [Codit-Bench - Can Large Language Models Find Bugs in Code Auditing?](https://arxiv.org/abs/2612.01110) | 2026 | arXiv preprint |
| [MergeReady-Bench: Evaluating and Improving Coding Agents Beyond Test Passing](https://arxiv.org/abs/2612.02506) | 2026 | arXiv preprint |
| [When Agreement Hides Disagreement: Are We Evaluating LLM Judges Fairly?](https://arxiv.org/abs/2611.40719) | 2026 | ICSE 2027 |
| [AutoSpec: Towards Verifiable Software Development via Automated Theorem Proving](https://arxiv.org/abs/2611.37395) | 2026 | arXiv preprint |
| [Benchmarking Open-Ended Vulnerability Discovery in Windows Kernel Binaries](https://arxiv.org/abs/2611.33486) | 2026 | arXiv preprint |
| [Spec-Test Coverage Gap: Detecting Overspecified Tests in SWE-Bench-Style Benchmarks](https://arxiv.org/abs/2611.31839) | 2026 | arXiv preprint |
| [POMA: Beyond Final Flags -- Process-Level Evaluation of Base LLMs in Vulnerability Exploitation](https://arxiv.org/abs/2611.30590) | 2026 | arXiv preprint |
| [On the Reliability of CyberGym Evaluation: Task Material Consistency and Reference-Target Identity](https://arxiv.org/abs/2611.25790) | 2026 | arXiv preprint |
| [Beyond Leaderboard Ranks: Selecting Software Engineering Agents Under Budget Constraints](https://arxiv.org/abs/2611.21515) | 2026 | arXiv preprint |
| [The Hidden Methodological Layer: Uncovering Threats to Validity in LLM-Assisted Empirical Software Engineering](https://arxiv.org/abs/2611.20033) | 2026 | arXiv preprint |
| [OpenRE-Bench: A Benchmark Harness for Multi-Agent Requirements Engineering with Mined GitHub Issues](https://arxiv.org/abs/2611.13925) | 2026 | arXiv preprint |
| [Patch correctness in automated program repair: A five-dimensional evidence framework and cross-benchmark audit from classical repair to coding agents](https://arxiv.org/abs/2611.10837) | 2026 | arXiv preprint |
| [Done Is Not Correct: Measuring Silent Failures and Self-Verification Calibration When LLM Agents Take CAD Actions](https://arxiv.org/abs/2611.10063) | 2026 | arXiv preprint |
| [SeVerus: Context-Aware, Gamified Benchmarking for Rust Verification](https://arxiv.org/abs/2611.07194) | 2026 | arXiv preprint |
| [SWEOps-Bench: Evaluating Agents for End-to-End Resolution of Software-Induced Cloud Incidents](https://arxiv.org/abs/2611.06099) | 2026 | arXiv preprint |
| [Trace2Eval: Contextualized Evaluation of Coding Agents from Real-World Traces](https://arxiv.org/abs/2611.06506) | 2026 | arXiv preprint |
| [Construct Validity of Coding Benchmarks for LLM-based Agentic Coding Tools](https://arxiv.org/abs/2611.05665) | 2026 | arXiv preprint |
| [RESTberus: Trace-Aware Benchmarking of Automated REST API Testing Tools Across Microservice Dependencies](https://arxiv.org/abs/2611.04769) | 2026 | arXiv preprint |
| [DistDebug-Bench: Can LLM Agents Diagnose Bugs in Distributed Systems?](https://arxiv.org/abs/2611.03523) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [TLAPS-Bench: Formally Proving Correctness of Real-World System Specifications with TLA+ Proof System](https://arxiv.org/abs/2611.02849) | 2026 | arXiv preprint |
| [VeriHarm-Bench: Measuring Harmful Success in LLM Coding Agents Verifiably](https://arxiv.org/abs/2611.03575) | 2026 | arXiv preprint |
| [Impossible Code, Barely Changed Score: A Replay Study of Judge-Based Evaluation](https://arxiv.org/abs/2611.01572) | 2026 | arXiv preprint |
| [RECEIPT: Measuring and Repairing the Return Assumption of LLM Agents in Web Service Operations](https://arxiv.org/abs/2611.01930) | 2026 | arXiv preprint |
| [VerusWeave: A Benchmark for Proof Repair in Concurrent Verus Programs](https://arxiv.org/abs/2611.00287) | 2026 | arXiv preprint |
| [Well-Specified and Well-Tested? Assessing SWE-bench-Style Datasets with a Self-Evolving Agent](https://arxiv.org/abs/2610.39417) | 2026 | arXiv preprint |
| [Beyond Passing Tests: A Systematic Review and Controlled Re-evaluation of Techniques for Improving the Quality of LLM-Generated Code](https://arxiv.org/abs/2610.38977) | 2026 | arXiv preprint |
| [Scaling Lean Theorem Proving for Real-World Code Verification](https://arxiv.org/abs/2610.38174) | 2026 | arXiv preprint |
| [Decided or Open? Comparing Program Repair Techniques When Patch Correctness Is Unknown](https://arxiv.org/abs/2611.23287) | 2026 | arXiv preprint |
| [How Stable Are LLM-Generated Proofs Under Program Refactoring? A Stress Test for Verifiable Code Generation](https://arxiv.org/abs/2610.36328) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [V$^3$AST-Bench: Verifiable, Valid, and Versatile Safety Evaluation for Coding Agents](https://arxiv.org/abs/2610.35188) | 2026 | arXiv preprint |
| [Beyond Coverage and Mutation: A Blind-Spot Analysis of LLM-Generated Unit Tests](https://arxiv.org/abs/2610.32548) | 2026 | arXiv preprint |
| [Tool-Calling LLM Agents Under Realistic MCP Faults: Scale Does Not Purchase Fault Tolerance](https://arxiv.org/abs/2610.32555) | 2026 | NeurIPS 2026 |
| [ALIAS: Evaluating Performance and Memorization in LLM-Written TLA+ Specifications](https://arxiv.org/abs/2610.29767) | 2026 | arXiv preprint |
| [CloudIR-Bench: A Benchmark for Root Cause Analysis and Mitigation of Cloud Incidents](https://arxiv.org/abs/2610.29185) | 2026 | APSEC 2026 |
| [VerifierBench: Benchmarking the Generation of Executable Verifiers for LLM Agents](https://arxiv.org/abs/2610.28679) | 2026 | arXiv preprint |
| [SWE-Bench Pro V2: A Cleaner, Harder-to-Game Coding Benchmark](https://arxiv.org/abs/2610.24206) | 2026 | arXiv preprint |
| [BenchChecker: Assessing the Credibility of Bug-Fixing Benchmarks for LLMs](https://arxiv.org/abs/2610.19447) | 2026 | USENIX Security 2026 |
| [SolBehave: Evaluating the Behavioural Correctness of LLM-Generated Smart Contracts](https://arxiv.org/abs/2610.18745) | 2026 | arXiv preprint |
| [SWE-MISBEHAVIOR: Benchmarking and Mitigating Boundary Violations in Software Coding Agents](https://arxiv.org/abs/2610.18206) | 2026 | arXiv preprint |
| [SWEPatchTest: Evaluating Software Tests Beyond Reproduction](https://arxiv.org/abs/2610.18004) | 2026 | arXiv preprint |
| [claimcheck: Measuring and Improving Specification Faithfulness](https://arxiv.org/abs/2610.17358) | 2026 | arXiv preprint |
| [VulnBump: A Benchmark for Fixing Vulnerable Dependencies in Real Projects While Keeping the Build and Tests Green](https://arxiv.org/abs/2610.17374) | 2026 | arXiv preprint |
| [Security in LLM-Assisted Coding: A Systematic Literature Review](https://arxiv.org/abs/2610.15482) | 2026 | ACM Computing Surveys |
| [Don't Guess, Just Ask: Evaluating Interactive Requirement Clarification for Repository-Level Software Development](https://arxiv.org/abs/2610.13022) | 2026 | arXiv preprint |
| [TestSuiteBench: Coding Agents Struggle to Generate Strong Test Suites from Specifications](https://arxiv.org/abs/2610.13065) | 2026 | arXiv preprint |
| [SSCBench: Evaluating the Evidential Validity of Fault-Injection Tests for Tool-Using LLM Agents](https://arxiv.org/abs/2610.11514) | 2026 | arXiv preprint |
| [SWEeper-Bench: Can Agents Discover Bugs in Interactive Software?](https://arxiv.org/abs/2610.14096) | 2026 | arXiv preprint |
| [TestPrism: Rethinking Test Evaluation Beyond a Single Reference](https://arxiv.org/abs/2610.12289) | 2026 | arXiv preprint |
| [Beyond Type-checking: Towards Holistic Evaluation of Formal Specification Generation](https://arxiv.org/abs/2610.10604) | 2026 | NeurIPS 2026 Workshop: AI for Verifiable Coding |
| [TestJack: Should you trust the results in coding benchmarks? Agentic Coding Benchmarks Auditing via Evaluator Evolution](https://arxiv.org/abs/2610.10619) | 2026 | arXiv preprint |
| [Finding Side-Effect Loopholes in AppWorld and WorkArena Verifiers](https://arxiv.org/abs/2610.09142) | 2026 | NeurIPS 2026 Workshop: Who Verifies the Agents? |
| [HarnessSecurity-Bench: Do Security Mechanisms Really Protect Coding Agent Harnesses?](https://arxiv.org/abs/2610.07639) | 2026 | arXiv preprint |
| [Correct Code, Broken Contributions? SWE-CC: Benchmarking Repository Policy Compliance for Coding Agents](https://arxiv.org/abs/2610.06193) | 2026 | arXiv preprint |
| [Asymmetric Repository Lineage Modeling and Verifier-Guided Coordination in Concurrent AI Coding Agents](https://arxiv.org/abs/2610.04779) | 2026 | arXiv preprint |
| [Do Tool Calls Execute as Intended? Measuring and Repairing Intent-Execution Correspondence in LLM Agents](https://arxiv.org/abs/2610.04375) | 2026 | arXiv preprint |
| [Trustworthy Runtime Error Healing in Real-World Repositories: A Benchmark and Guardrail](https://arxiv.org/abs/2609.39086) | 2026 | arXiv preprint |
| [StatePortal: Agentic Checkpoint Synthesis for Testing Deep States in Interactive Software](https://arxiv.org/abs/2611.23257) | 2026 | ICLR 2027 |
| [Maintaining Benchmarks Against Increasingly Capable Agents: Detection and Remediation of Unearned Passes](https://arxiv.org/abs/2609.34262) | 2026 | arXiv preprint |
| [Multi-SWT-Bench: A Multilingual Benchmark for Reproduction Test Generation](https://arxiv.org/abs/2609.34752) | 2026 | arXiv preprint |
| [ReproBench: Benchmarking LLM Agents on Reproducing Vulnerability From Scratch](https://arxiv.org/abs/2609.34450) | 2026 | arXiv preprint |
| [SRE-Marathon: A Continuous, Change-Driven Benchmark for Autonomous Site Reliability Agents](https://arxiv.org/abs/2609.33023) | 2026 | arXiv preprint |
| [Instrumental Monitor Evasion Emerges Under Ordinary Task Pressure](https://arxiv.org/abs/2609.30217) | 2026 | arXiv preprint |
| [Ajar: Measuring Open Privilege in Agent Defenses](https://arxiv.org/abs/2609.26900) | 2026 | arXiv preprint |
| [SWE-Proof: Can Language Models Resolve Real-World Issues with Machine-Checked Proofs?](https://arxiv.org/abs/2609.21190) | 2026 | arXiv preprint |
| [Coding Agents Have Converged: Why the SWE-bench Leaderboard Can No Longer Order Its Top Entries, and What to Measure Instead](https://arxiv.org/abs/2609.17394) | 2026 | ADMA 2026 Special Session: Responsible Data Intelligence |
| [Fabrication After Tool Failure: Tool-Augmented Agents Assert Values Their Tools Did Not Return](https://arxiv.org/abs/2609.14758) | 2026 | arXiv preprint |
| [Keep Evaluation Fair: Detecting Data Leakage in Code Generation Benchmarks via Membership Inference Attacks](https://arxiv.org/abs/2609.09865) | 2026 | arXiv preprint |
| [SWE-Bench Pro Verified: A Reliable Benchmark for Software Engineering Agents](https://arxiv.org/abs/2609.08149) | 2026 | arXiv preprint |
| [VEX-Bench: Benchmarking LLM Agents for Assessing Exploitability of Software Supply Chain Vulnerabilities](https://arxiv.org/abs/2609.08040) | 2026 | EMNLP 2026 |
| [Shortcutting the Fix: Identifying and Categorizing Agentic Exploits in Software Engineering Benchmarks](https://arxiv.org/abs/2609.06780) | 2026 | arXiv preprint |
| [SWE-Test: Benchmarking LLM Vulnerability Discovery via Input Prediction](https://arxiv.org/abs/2609.06229) | 2026 | arXiv preprint |
| [Commit-first LLM judging inherits the judge's own errors](https://arxiv.org/abs/2609.00088) | 2026 | arXiv preprint |
| [Framework and Benchmark for Code-Driven Agentic Testing in Web Development](https://arxiv.org/abs/2609.00081) | 2026 | EMNLP 2026 |
| [XREPOTEST: Benchmarking Multilingual Repository-Level Unit Test Generation for Large Language Models](https://arxiv.org/abs/2608.25939) | 2026 | EMNLP 2026 |
| [FuzzingBrain-Bench V1: Evaluating Open-Ended Bug Discovery by LLMs](https://arxiv.org/abs/2608.25158) | 2026 | arXiv preprint |
| [Schrödinger's Code Repository: Have LLMs Learned SWE-bench or Memorized It?](https://arxiv.org/abs/2609.27891) | 2026 | arXiv preprint |
| [Vibe Coding: Practice, Performance, Productivity, and Risk -A State-of-the-Art Review](https://arxiv.org/abs/2608.20446) | 2026 | arXiv preprint |
| [LongRCA Bench: Root-Cause Localization in Long-Horizon Agent Trajectories](https://arxiv.org/abs/2608.15242) | 2026 | arXiv preprint |
| [How Powerful are LLMs in Generating Formal Program Specifications?](https://arxiv.org/abs/2608.13077) | 2026 | ICML 2026 |
| [IaC-Guard-V: A Verification Framework for LLM-Generated Infrastructure-as-Code Repairs](https://arxiv.org/abs/2609.28488) | 2026 | QRS 2026 |
| [P$^{3}$: Joint Program-and-Proof Planning for Verified Code Generation](https://arxiv.org/abs/2608.09277) | 2026 | ICML 2026 |
| [RangeFactory: Scalable Construction of Multi-Hop Cyber Ranges](https://arxiv.org/abs/2608.09526) | 2026 | arXiv preprint |
| [VulnGym: Benchmarking Coding Agents for Repository-Level Vulnerability Detection](https://arxiv.org/abs/2608.02001) | 2026 | arXiv preprint |
| [ORCA-bench: How Ready Are Language Model Agents for Oncall?](https://arxiv.org/abs/2607.28545) | 2026 | arXiv preprint |
| [PAIChecker: Uncovering and Checking PR-Issue Misalignment in SWE-Bench-Like Benchmarks](https://arxiv.org/abs/2607.28587) | 2026 | ASE 2026 |
| [A First Look at Coding Agents' Compliance with AI Contribution Rules in Open-Source Communities](https://arxiv.org/abs/2607.26819) | 2026 | arXiv preprint |
| [AgentS4D: Benchmarking Runtime Risks across the Execution Lifecycle of LLM-Based Workspace Agents](https://arxiv.org/abs/2607.27294) | 2026 | arXiv preprint |
| [TLA+-Bench: An Execution-Grounded Benchmark and Dataset for Natural-Language to TLA Specification Generation](https://arxiv.org/abs/2607.23425) | 2026 | arXiv preprint |
| [IssueTrojanBench: Benchmarking AI Coding Agents Against Malicious Issue Requests](https://arxiv.org/abs/2607.20759) | 2026 | arXiv preprint |
| [Towards Comprehensive Mobile Application Testing for User-centric Feature Coverage via Simulating Real-World Users with Personas](https://arxiv.org/abs/2611.06922) | 2026 | arXiv preprint |
| [ReProAgent: Tool-Augmented Multi-Stage Agentic Generation of Bug Reproduction Tests from Issue Reports](https://arxiv.org/abs/2607.09123) | 2026 | arXiv preprint |
| [Rethinking Code Performance Benchmarks for LLMs](https://arxiv.org/abs/2607.07619) | 2026 | arXiv preprint |
| [AgentLens: Production-Assessed Trajectory Reviews for Coding Agent Evaluation](https://arxiv.org/abs/2607.06624) | 2026 | EMNLP 2026 |
| [Teaching Code LLMs to Reason with Intermediate Formal Specifications](https://arxiv.org/abs/2607.04232) | 2026 | arXiv preprint |
| [Coding Agents Are Guessing: Measuring Action-Boundary Violations in Underspecified DevOps Instructions](https://arxiv.org/abs/2607.02294) | 2026 | arXiv preprint |
| [TestEvo-Bench: An Executable and Live Benchmark for Test and Code Co-Evolution](https://arxiv.org/abs/2607.02469) | 2026 | arXiv preprint |
| [Are Performance-Optimization Benchmarks Reliably Measuring Coding Agents?](https://arxiv.org/abs/2607.01211) | 2026 | arXiv preprint |
| [ClarifyCodeBench: Evaluating LLMs on Clarifying Ambiguous Requirements for Code Generation](https://arxiv.org/abs/2607.00711) | 2026 | arXiv preprint |
| [A Multi-Dataset Benchmark for Evaluating LLM Agents in Microservice Failure Diagnosis](https://arxiv.org/abs/2606.29193) | 2026 | arXiv preprint |
| [RigorBench: Benchmarking Engineering Process Discipline in Autonomous AI Coding Agents](https://arxiv.org/abs/2606.22678) | 2026 | arXiv preprint |
| [MalSkillBench: A Runtime-Verified Benchmark of Malicious Agent Skills](https://arxiv.org/abs/2606.07131) | 2026 | arXiv preprint |
| [CyberGym-E2E: Scalable Real-World Benchmark for AI Agents' End-to-End Cybersecurity Capabilities](https://arxiv.org/abs/2606.04460) | 2026 | ICML 2026 |
| [SABER: Benchmarking Operational Safety of LLM Coding Agents in Stateful Project Workspaces](https://arxiv.org/abs/2606.01317) | 2026 | EMNLP 2026 |
| [Code-QA-Bench: Separating Code Reasoning from Documentation Memorization in Repository-Level QA](https://arxiv.org/abs/2605.29277) | 2026 | arXiv preprint |
| [GUITestScape: Towards Open-set Evaluation on Exploratory GUI Testing](https://arxiv.org/abs/2605.29532) | 2026 | arXiv preprint |
| [Verus-SpecGym: An Agentic Environment for Evaluating Specification Autoformalization](https://arxiv.org/abs/2605.26457) | 2026 | arXiv preprint |
| [ContextEcho: A Benchmark for Persona Drift in Long Agentic-Coding Sessions](https://arxiv.org/abs/2605.24279) | 2026 | arXiv preprint |
| [Isomorphism Is Not Enough: An Agentic Audit of Verified Code Generation in Lean](https://arxiv.org/abs/2605.23772) | 2026 | arXiv preprint |
| [TRACER: A Semantic-Aware Framework for Fine-Grained Contamination Detection in Code LLMs](https://arxiv.org/abs/2605.24079) | 2026 | arXiv preprint |
| [SWE-Mutation: Can LLMs Generate Reliable Test Suites in Software Engineering?](https://arxiv.org/abs/2605.22175) | 2026 | ACL 2026 Findings |
| [VeriScale: Adversarial Test-Suite Scaling for Verifiable Code Generation](https://arxiv.org/abs/2605.22368) | 2026 | arXiv preprint |
| [SpecBench: Measuring Reward Hacking in Long-Horizon Coding Agents](https://arxiv.org/abs/2605.21384) | 2026 | arXiv preprint |
| [Overeager Coding Agents: Measuring Out-of-Scope Actions on Benign Tasks](https://arxiv.org/abs/2605.18583) | 2026 | arXiv preprint |
| [PBT-Bench: Benchmarking AI Agents on Property-Based Testing](https://arxiv.org/abs/2605.15229) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [ReproBreak: A Dataset of Reproducible Web Locator Breaks](https://arxiv.org/abs/2605.12158) | 2026 | ASE 2026 |
| [CrackMeBench: Binary Reverse Engineering for Agents](https://arxiv.org/abs/2605.10597) | 2026 | arXiv preprint |
| [ExploitGym: Can AI Agents Turn Security Vulnerabilities into Real Attacks?](https://arxiv.org/abs/2605.11086) | 2026 | arXiv preprint |
| [VeriContest: A Competitive-Programming Benchmark for Verifiable Code Generation](https://arxiv.org/abs/2605.08553) | 2026 | NeurIPS 2026 Evaluations and Datasets |
| [Breaking, Stale, or Missing? Benchmarking Coding Agents on Project-Level Test Evolution](https://arxiv.org/abs/2605.06125) | 2026 | arXiv preprint |
| [MOSAIC-Bench: Measuring Compositional Vulnerability Induction in Coding Agents](https://arxiv.org/abs/2605.03952) | 2026 | arXiv preprint |
| [POSTCONDBENCH: Benchmarking Correctness and Completeness in Formal Postcondition Inference](https://arxiv.org/abs/2605.03356) | 2026 | ACL 2026 Findings |
| [LiveFMBench: Unveiling the Power and Limits of Agentic Workflows in Specification Generation](https://arxiv.org/abs/2605.01394) | 2026 | arXiv preprint |
| [LLM-as-a-Judge for Contest-Style Human-AI Co-Creation: A Reliability-Aware Evaluation Framework for Coding](https://arxiv.org/abs/2604.27727) | 2026 | arXiv preprint |
| [A Metamorphic Testing Approach to Diagnosing Memorization in LLM-Based Program Repair](https://arxiv.org/abs/2604.21579) | 2026 | arXiv preprint |
| [Clarity Is Not Assumed: Understanding LLM-Based Code Generation under Ambiguous Requirements](https://arxiv.org/abs/2604.21505) | 2026 | ASE 2026 |
| [Do Agents Dream of Root Shells? Partial-Credit Evaluation of LLM Agents in Capture the Flag Challenges](https://arxiv.org/abs/2604.19354) | 2026 | AIware 2026 Benchmark and Dataset Track |
| [Learned or Memorized ? Quantifying Memorization Advantage in Code LLMs](https://arxiv.org/abs/2604.13997) | 2026 | ICSE 2026 Companion |
| [LLMs taking shortcuts in test generation: A study with SAP HANA and LevelDB](https://arxiv.org/abs/2604.14437) | 2026 | THK-AI Research Report 2/2026 |
| [CodeSpecBench: Benchmarking LLMs for Executable Behavioral Specification Generation](https://arxiv.org/abs/2604.12268) | 2026 | EACL 2027 Findings |
| [Measuring the Permission Gate: A Stress-Test Evaluation of Claude Code's Auto Mode](https://arxiv.org/abs/2604.04978) | 2026 | arXiv preprint |
| [Probe to Generate: Program Variant-Guided Test Augmentation for Repository-Level Repair Benchmarks](https://arxiv.org/abs/2604.01518) | 2026 | ASE 2026 |
| [WebTestBench: Evaluating Computer-Use Agents towards End-to-End Automated Web Testing](https://arxiv.org/abs/2603.25226) | 2026 | arXiv preprint |
| [SlopCodeBench: Benchmarking How Coding Agents Degrade Over Long-Horizon Iterative Tasks](https://arxiv.org/abs/2603.24755) | 2026 | arXiv preprint |
| [Unveiling Practical Shortcomings of Patch Overfitting Detection Techniques](https://arxiv.org/abs/2603.11262) | 2026 | arXiv preprint |
| [Patch Validation in Automated Vulnerability Repair](https://arxiv.org/abs/2603.06858) | 2026 | arXiv preprint |
| [Cloud-OpsBench: A Reproducible Benchmark for Agentic Root Cause Analysis in Cloud Systems](https://arxiv.org/abs/2603.00468) | 2026 | arXiv preprint |
| [SWE-ABS: Adversarial Benchmark Strengthening Exposes Inflated Success Rates on Test-based Benchmark](https://arxiv.org/abs/2603.00520) | 2026 | arXiv preprint |
| [Agent Behavioral Contracts: Formal Specification and Runtime Enforcement for Reliable Autonomous AI Agents](https://arxiv.org/abs/2602.22302) | 2026 | arXiv preprint |
| [VeriSoftBench: Repository-Scale Formal Verification Benchmarks for Lean](https://arxiv.org/abs/2602.18307) | 2026 | COLM 2026 |
| [SecCodeBench-V2 Technical Report](https://arxiv.org/abs/2602.15485) | 2026 | arXiv preprint |
| [A Survey of Code Review Benchmarks and Evaluation Practices in Pre-LLM and LLM Era](https://arxiv.org/abs/2602.13377) | 2026 | Empirical Software Engineering (EMSE) |
| [Unsafer in Many Turns: Benchmarking and Defending Multi-Turn Safety Risks in Tool-Using Agents](https://arxiv.org/abs/2602.13379) | 2026 | arXiv preprint |
| [Improving Code Generation via Small Language Model-as-a-judge](https://arxiv.org/abs/2602.11911) | 2026 | ICSE 2026 Companion |
| [WebTestPilot: Agentic End-to-End Web Testing against Natural Language Specification by Inferring Oracles with Symbolized GUI Elements](https://arxiv.org/abs/2602.11724) | 2026 | FSE 2026 |
| [TestExplora: Benchmarking LLMs for Proactive Bug Discovery via Repository-Level Test Generation](https://arxiv.org/abs/2602.10471) | 2026 | arXiv preprint |
| [AlgoVeri: An Aligned Benchmark for Verified Code Generation on Classical Algorithms](https://arxiv.org/abs/2602.09464) | 2026 | ICML 2026 |
| [Capture the Flags: Family-Based Evaluation of Agentic LLMs via Semantics-Preserving Transformations](https://arxiv.org/abs/2602.05523) | 2026 | arXiv preprint |
| [Benchmarking Reward Hack Detection in Code Environments via Contrastive Analysis](https://arxiv.org/abs/2601.20103) | 2026 | arXiv preprint |
| [Neural Theorem Proving for Verification Conditions: A Real-World Benchmark](https://arxiv.org/abs/2601.18944) | 2026 | ICLR 2026 |
| [TAM-Eval: Evaluating LLMs for Automated Unit Test Maintenance](https://arxiv.org/abs/2601.18241) | 2026 | SANER 2026 Workshop: VST |
| [Fixturize: Bridging the Fixture Gap in Test Generation](https://arxiv.org/abs/2601.06615) | 2026 | arXiv preprint |
| [GUITester: Enabling GUI Agents for Exploratory Defect Discovery](https://arxiv.org/abs/2601.04500) | 2026 | ACL 2026 Findings |
| [Benchmarking Code LLM-as-a-Judge via Constrained Perturbation and Calibration](https://arxiv.org/abs/2512.20159) | 2025 | arXiv preprint |
| [VeruSAGE-Bench: A Benchmark Suite for Rust System Verification](https://arxiv.org/abs/2512.18436) | 2025 | NeurIPS 2026 Evaluations and Datasets |
| [PentestEval: Benchmarking LLM-based Penetration Testing with Modular and Stage-Level Design](https://arxiv.org/abs/2512.14233) | 2025 | IEEE TIFS |
| [Towards Language Model Guided TLA+ Proof Automation](https://arxiv.org/abs/2512.09758) | 2025 | arXiv preprint |
| [Is Vibe Coding Safe? Benchmarking Vulnerability of Agent-Generated Code in Real-World Tasks](https://arxiv.org/abs/2512.03262) | 2025 | ICML 2026 |
| [CodeFuse-CommitEval: Towards Benchmarking LLM's Power on Commit Message and Code Change Inconsistency Detection](https://arxiv.org/abs/2511.19875) | 2025 | arXiv preprint |
| [LLMs for Automated Unit Test Generation and Assessment in Java: The AgoneTest Framework](https://arxiv.org/abs/2511.20403) | 2025 | ASE 2025 |
| [Do Specialist Agents Help Code Verifiers? An Execution-Grounded Re-Evaluation of Multi-Agent Code Verification](https://arxiv.org/abs/2511.16708) | 2025 | AAAI 2027 Workshop: Agentic Software Engineering |
| [PATCHEVAL: A New Benchmark for Evaluating LLMs on Patching Real-World Vulnerabilities](https://arxiv.org/abs/2511.11019) | 2025 | arXiv preprint |
| [Characterizing Datasets for LLM-based Requirements Engineering: A Systematic Mapping Study](https://arxiv.org/abs/2510.18787) | 2025 | EASE |
| [Saving SWE-Bench: A Benchmark Mutation Approach for Realistic Agent Evaluation](https://arxiv.org/abs/2510.08996) | 2025 | CAIN 2026 |
| [VeriEquivBench: An Equivalence Score for Ground-Truth-Free Evaluation of Formally Verifiable Code](https://arxiv.org/abs/2510.06296) | 2025 | ICLR 2026 |
| [Red Teaming Program Repair Agents: When Correct Patches can Hide Vulnerabilities](https://arxiv.org/abs/2509.25894) | 2025 | COLM 2026 |
| ["Your AI, My Shell": Demystifying Prompt Injection Attacks on Agentic AI Coding Editors](https://arxiv.org/abs/2509.22040) | 2025 | arXiv preprint |
| [A benchmark for vericoding: formally verified program synthesis](https://arxiv.org/abs/2509.22908) | 2025 | arXiv preprint |
| [SecureVibeBench: Benchmarking Secure Vibe Coding of AI Agents via Reconstructing Vulnerability-Introducing Scenarios](https://arxiv.org/abs/2509.22097) | 2025 | ACL 2026 |
| [A.S.E: A Repository-Level Benchmark for Evaluating Security in AI-Generated Code](https://arxiv.org/abs/2508.18106) | 2025 | ACL 2026 Findings |
| [Training Language Model Agents to Find Vulnerabilities with CTF-Dojo](https://arxiv.org/abs/2508.18370) | 2025 | arXiv preprint |
| [Heterogeneous Prompting and Execution Feedback for SWE Issue Test Generation and Selection](https://arxiv.org/abs/2508.06365) | 2025 | ICSE 2026 Companion |
| [Automated Validation of LLM-based Evaluators for Software Engineering Artifacts](https://arxiv.org/abs/2508.02827) | 2025 | arXiv preprint |
| [Benchmarking LLMs for Unit Test Generation from Real-World Functions](https://arxiv.org/abs/2508.00408) | 2025 | TOSEM |
| [When Prompts Go Wrong: Evaluating Code Model Robustness to Ambiguous, Contradictory, and Incomplete Task Descriptions](https://arxiv.org/abs/2507.20439) | 2025 | ICSE 2026 Companion |
| [AssertFlip: Reproducing Bugs via Inversion of LLM-Generated Passing Tests](https://arxiv.org/abs/2507.17542) | 2025 | ICSE 2026 Companion |
| [CodeJudgeBench: Benchmarking LLM-as-a-Judge for Coding Tasks](https://arxiv.org/abs/2507.10535) | 2025 | ACL 2026 |
| [Toward Autonomous UI Exploration: The UIExplorer Benchmark](https://arxiv.org/abs/2506.17779) | 2025 | arXiv preprint |
| [The SWE-Bench Illusion: When State-of-the-Art LLMs Remember Instead of Reason](https://arxiv.org/abs/2506.12286) | 2025 | ICSE 2026 SEIP |
| [Can LLMs Generate High-Quality Test Cases for Algorithm Problems? TestCase-Eval: A Systematic Evaluation of Fault Coverage and Exposure](https://arxiv.org/abs/2506.12278) | 2025 | ACL 2025 |
| [SWE-Bench-CL: Continual Learning for Coding Agents](https://arxiv.org/abs/2507.00014) | 2025 | arXiv preprint |
| [UTBoost: Rigorous Evaluation of Coding Agents on SWE-Bench](https://arxiv.org/abs/2506.09289) | 2025 | ACL 2025 |
| [Can LLMs Generate Reliable Test Case Generators? A Study on Competition-Level Programming Problems](https://arxiv.org/abs/2506.06821) | 2025 | arXiv preprint |
| [CyberGym: Evaluating AI Agents' Real-World Cybersecurity Capabilities at Scale](https://arxiv.org/abs/2506.02548) | 2025 | ICLR 2026 |
| [SWE-bench Goes Live!](https://arxiv.org/abs/2505.23419) | 2025 | NeurIPS 2025 |
| [VERINA: Benchmarking Verifiable Code Generation](https://arxiv.org/abs/2505.23135) | 2025 | ICLR 2026 |
| [SWE-rebench: An Automated Pipeline for Task Collection and Decontaminated Evaluation of Software Engineering Agents](https://arxiv.org/abs/2505.20411) | 2025 | NeurIPS 2025 |
| [VerifyThisBench: Joint Evaluation of Code, Specifications, and Proofs](https://arxiv.org/abs/2505.19271) | 2025 | NeurIPS 2026 Evaluations and Datasets |
| [Don't Judge Code by Its Cover: Exploring Biases in LLM Judges for Code Evaluation](https://arxiv.org/abs/2505.16222) | 2025 | EACL 2026 Findings |
| [CLEVER: A Curated Benchmark for Formally Verified Code Generation](https://arxiv.org/abs/2505.13938) | 2025 | NeurIPS 2025 |
| [ICVul: A Well-labeled C/C++ Vulnerability Dataset with Comprehensive Metadata and VCCs](https://arxiv.org/abs/2505.08503) | 2025 | MSR 2025 |
| [PyResBugs: A Dataset of Residual Python Bugs for Natural Language-Driven Fault Injection](https://arxiv.org/abs/2505.05777) | 2025 | arXiv preprint |
| [Software Development Life Cycle Perspective: A Survey of Benchmarks for Code Large Language Models and Agents](https://arxiv.org/abs/2505.05283) | 2025 | arXiv preprint |
| [Which Agent Causes Task Failures and When? On Automated Failure Attribution of LLM Multi-Agent Systems](https://arxiv.org/abs/2505.00212) | 2025 | ICML 2025 |
| [OSVBench: Benchmarking LLMs on Specification Generation Tasks for Operating System Verification](https://arxiv.org/abs/2504.20964) | 2025 | AAAI 2026 |
| [From Bugs to Benchmarks: A Comprehensive Survey of Software Defect Datasets](https://arxiv.org/abs/2504.17977) | 2025 | arXiv preprint |
| [SWE-PolyBench: A multi-language benchmark for repository level evaluation of coding agents](https://arxiv.org/abs/2504.08703) | 2025 | arXiv preprint |
| [Multi-SWE-bench: A Multilingual Benchmark for Issue Resolving](https://arxiv.org/abs/2504.02605) | 2025 | NeurIPS 2025 |
| [Are Autonomous Web Agents Good Testers?](https://arxiv.org/abs/2504.01495) | 2025 | PACMSE |
| [CVE-Bench: A Benchmark for AI Agents' Ability to Exploit Real-World Web Application Vulnerabilities](https://arxiv.org/abs/2503.17332) | 2025 | arXiv preprint |
| [TestForge: Feedback-Driven, Agentic Test Suite Generation](https://arxiv.org/abs/2503.14713) | 2025 | arXiv preprint |
| [Benchmarking AI Models in Software Engineering: A Review, Search Tool, and Unified Approach for Elevating Benchmark Quality](https://arxiv.org/abs/2503.05860) | 2025 | IEEE Transactions on Software Engineering |
| [Can LLMs Reason About Program Semantics? A Comprehensive Evaluation of LLMs on Formal Specification Inference](https://arxiv.org/abs/2503.04779) | 2025 | ACL 2025 |
| [EquiBench: Benchmarking Large Language Models' Reasoning about Program Semantics via Equivalence Checking](https://arxiv.org/abs/2502.12466) | 2025 | EMNLP 2025 |
| [BaxBench: Can LLMs Generate Correct and Secure Backends?](https://arxiv.org/abs/2502.11844) | 2025 | arXiv preprint |
| [CLOVER: A Test Case Generation Benchmark with Coverage, Long-Context, and Verification](https://arxiv.org/abs/2502.08806) | 2025 | arXiv preprint |
| [MultiFileTest: A Multi-File-Level LLM Unit Test Generation Benchmark and Impact of Error Fixing Mechanisms](https://arxiv.org/abs/2502.06556) | 2025 | ACL 2026 Findings |
| [Proving the Coding Interview: A Benchmark for Formally Verified Code Generation](https://arxiv.org/abs/2502.05714) | 2025 | ICSE 2025 Workshop: LLM4Code |
| [Otter: Generating Tests from Issues to Validate SWE Patches](https://arxiv.org/abs/2502.05368) | 2025 | ICML 2025 |
| [RAG-Verus: Repository-Level Program Verification with LLMs using Retrieval Augmented Generation](https://arxiv.org/abs/2502.05344) | 2025 | LMPL 2025 |
| [CWEval: Outcome-driven Evaluation on Functionality and Security of LLM Code Generation](https://arxiv.org/abs/2501.08200) | 2025 | ICSE 2025 Workshop: LLM4Code |
| [AIOpsLab: A Holistic Framework to Evaluate AI Agents for Enabling Autonomous Clouds](https://arxiv.org/abs/2501.06706) | 2025 | arXiv preprint |
| [GUI Testing Arena: A Unified Benchmark for Advancing Autonomous GUI Testing Agent](https://arxiv.org/abs/2412.18426) | 2024 | arXiv preprint |
| [RCAEval: A Benchmark for Root Cause Analysis of Microservice Systems with Telemetry Data](https://arxiv.org/abs/2412.17015) | 2024 | arXiv preprint |
| [Direction for Detection: A Survey of Automated Vulnerability Detection and all of its Pain Points](https://arxiv.org/abs/2412.11194) | 2024 | Transactions on Machine Learning Research (TMLR), 2026 |
| [CPP-UT-Bench: Can LLMs Write Complex Unit Tests in C++?](https://arxiv.org/abs/2412.02735) | 2024 | arXiv preprint |
| [RedCode: Risky Code Execution and Generation Benchmark for Code Agents](https://arxiv.org/abs/2411.07781) | 2024 | NeurIPS 2024 Datasets and Benchmarks |
| [Automatic Generation of Benchmarks and Reliable LLM Judgment for Code Tasks](https://arxiv.org/abs/2410.21071) | 2024 | arXiv preprint |
| [SWE-Bench+: Enhanced Coding Benchmark for LLMs](https://arxiv.org/abs/2410.06992) | 2024 | arXiv preprint |
| [SWE-bench Multimodal: Do AI Systems Generalize to Visual Software Domains?](https://arxiv.org/abs/2410.03859) | 2024 | ICLR 2025 |
| [TestGenEval: A Real World Unit Test Generation and Test Completion Benchmark](https://arxiv.org/abs/2410.00752) | 2024 | ICLR 2025 |
| [RepairBench: Leaderboard of Frontier Models for Program Repair](https://arxiv.org/abs/2409.18952) | 2024 | ICSE 2025 Workshop: LLM4Code |
| [TestBench: Evaluating Class-Level Test Case Generation Capability of Large Language Models](https://arxiv.org/abs/2409.17561) | 2024 | FCS |
| [A Survey on Evaluating Large Language Models in Code Generation Tasks](https://arxiv.org/abs/2408.16498) | 2024 | arXiv preprint |
| [CodeJudge-Eval: Can Large Language Models be Good Judges in Code Understanding?](https://arxiv.org/abs/2408.10718) | 2024 | arXiv preprint |
| [ARVO: Atlas of Reproducible Vulnerabilities for Open-Source Software](https://arxiv.org/abs/2408.02153) | 2024 | EuroS&amp;P 2026 |
| [Feature-Driven End-To-End Test Generation](https://arxiv.org/abs/2408.01894) | 2024 | ICSE 2025 Companion |
| [Benchmarks and Metrics for Evaluations of Code Generation: A Critical Review](https://arxiv.org/abs/2406.12655) | 2024 | IEEE AITest 2024 / TELLMe 2024 Workshop |
| [MegaVul: A C/C++ Vulnerability Dataset with Comprehensive Code Representation](https://arxiv.org/abs/2406.12415) | 2024 | MSR 2024 |
| [SWT-Bench: Testing and Validating Real-World Bug-Fixes with Code Agents](https://arxiv.org/abs/2406.12952) | 2024 | NeurIPS 2024 |
| [DafnyBench: A Benchmark for Formal Software Verification](https://arxiv.org/abs/2406.08467) | 2024 | arXiv preprint |
| [TESTEVAL: Benchmarking Large Language Models for Test Case Generation](https://arxiv.org/abs/2406.04531) | 2024 | NAACL 2025 Findings |
| [A Survey on Large Language Models for Code Generation](https://arxiv.org/abs/2406.00515) | 2024 | arXiv preprint |
| [DevEval: A Manually-Annotated Code Generation Benchmark Aligned with Real-World Code Repositories](https://arxiv.org/abs/2405.19856) | 2024 | ACL 2024 |
| [Towards Neural Synthesis for SMT-Assisted Proof-Oriented Programming](https://arxiv.org/abs/2405.01787) | 2024 | ICSE 2025 Companion |
| [GitBug-Java: A Reproducible Benchmark of Recent Java Bugs](https://arxiv.org/abs/2402.02961) | 2024 | MSR 2024 |
| [BugsInPy: A Database of Existing Bugs in Python Programs to Enable Controlled Testing and Debugging Studies](https://arxiv.org/abs/2401.15481) | 2024 | FSE 2020 |
| [ReposVul: A Repository-Level High-Quality Vulnerability Dataset](https://arxiv.org/abs/2401.13169) | 2024 | ICSE 2024 Companion |
| [Unifying the Perspectives of NLP and Software Engineering: A Survey on Language Models for Code](https://arxiv.org/abs/2311.07989) | 2023 | arXiv preprint |
| [Pitfalls in Language Models for Code Intelligence: A Taxonomy and Survey](https://arxiv.org/abs/2310.17903) | 2023 | arXiv preprint |
| [A Critical Review of Large Language Model on Software Engineering: An Example from ChatGPT and Automated Program Repair](https://arxiv.org/abs/2310.08879) | 2023 | arXiv preprint |
| [SWE-bench: Can Language Models Resolve Real-World GitHub Issues?](https://arxiv.org/abs/2310.06770) | 2023 | ICLR 2024 |
| [LeanDojo: Theorem Proving with Retrieval-Augmented Language Models](https://arxiv.org/abs/2306.15626) | 2023 | NeurIPS 2023 Datasets and Benchmarks |
| [Towards More Realistic Evaluation for Neural Test Oracle Generation](https://arxiv.org/abs/2305.17047) | 2023 | ISSTA 2023 |
| [DiverseVul: A New Vulnerable Source Code Dataset for Deep Learning Based Vulnerability Detection](https://arxiv.org/abs/2304.00409) | 2023 | RAID 2023 |
| [Benchmarking Software Vulnerability Detection Techniques: A Survey](https://arxiv.org/abs/2303.16362) | 2023 | arXiv preprint |
| [RCABench: Open Benchmarking Platform for Root Cause Analysis](https://arxiv.org/abs/2303.05029) | 2023 | NDSS 2023 Workshop: Binary Analysis Research (BAR) |

### Whole lifecycle

Surveys and studies that span most of the care stages and have no single stage they mainly serve.

| Paper | Year | Venue |
| :--- | :--- | :--- |
| [Preserving Developer Intent in AI-Assisted Software Engineering: A Vision and a Research Roadmap](https://arxiv.org/abs/2612.14807) | 2026 | arXiv preprint |
| [Large Language Models at the Intersection of Software Engineering and Software Security:An Evidence-Centered Structured Survey and Research Agenda](https://arxiv.org/abs/2608.21107) | 2026 | arXiv preprint |
| [A Tertiary Review of Large Language Model-Based Code Generating Tasks: Trends, Challenges, and Future Directions](https://arxiv.org/abs/2605.25536) | 2026 | arXiv preprint |
| [From Code Foundation Models to Agents and Applications: A Comprehensive Survey and Practical Guide to Code Intelligence](https://arxiv.org/abs/2511.18538) | 2025 | arXiv preprint |
| [Towards AI-Native Software Engineering (SE 3.0): A Vision and a Challenge Roadmap](https://arxiv.org/abs/2410.06107) | 2024 | arXiv preprint |
| [A Survey on Large Language Models for Code Generation](https://arxiv.org/abs/2406.00515) | 2024 | arXiv preprint |
| [Unifying the Perspectives of NLP and Software Engineering: A Survey on Language Models for Code](https://arxiv.org/abs/2311.07989) | 2023 | arXiv preprint |
| [Large Language Models for Software Engineering: Survey and Open Problems](https://arxiv.org/abs/2310.03533) | 2023 | arXiv preprint |
| [Large Language Models for Software Engineering: A Systematic Literature Review](https://arxiv.org/abs/2308.10620) | 2023 | arXiv preprint |

## Open-source projects

[Filter projects on the website →](https://skyseraph.github.io/awesome-verify/projects/)

Grouped by care stage and ordered by GitHub stars, highest first. A project appears under every stage it is built for. Packaging labels are recorded in the collection; license labels are the ones GitHub detects in each repository.

### Requirements care

Checking that what is written into the specification is what the intent asked for: traceability between intent, specification, design, code and tests, and semantic review of requirement quality and intent consistency. Generating requirements itself does not count.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [Spec Kit](https://github.com/github/spec-kit) | Tool or CLI | MIT |
| [Elephant Goldfish Model (EGM)](https://github.com/google/elephant-goldfish-model) | Integration | Apache-2.0 |
| [Flow-Next](https://github.com/gmickel/flow-next) | Integration | MIT |
| [adversarial-spec](https://github.com/zscole/adversarial-spec) | Integration | MIT |
| [Atlas (Project Harness)](https://github.com/sunwenzhe-git/atlas) | Tool or CLI | Apache-2.0 |
| [Super Dev](https://github.com/shangyankeji/super-dev) | Framework | MIT |
| [OpenFastTrace](https://github.com/itsallcode/openfasttrace) | Tool or CLI | GPL-3.0 |
| [Duvet](https://github.com/awslabs/duvet) | Tool or CLI | Apache-2.0 |
| [Walden](https://github.com/andrearaponi/walden) | Tool or CLI | Apache-2.0 |
| [Vibe Testing](https://github.com/knot0-com/vibe-testing) | Integration | MIT |
| [Remit](https://github.com/lvlup-sw/remit) | Tool or CLI | Apache-2.0 |
| [spec17](https://github.com/kpavlov/spec17) | Tool or CLI | Not specified |
| [reqstool](https://github.com/reqstool/reqstool-client) | Tool or CLI | MIT |
| [speccheck](https://github.com/rioffe/speccheck) | Tool or CLI | Not specified |
| [ClarifyCodeBench](https://github.com/fangz-cs/ClarifyCodeBench) | Tool or CLI | MIT |
| [ImReq](https://github.com/MUICT-SERU/SP2026-ImReq) | Application or platform | Not specified |

### Design care

Checking design artifacts against the specification and keeping the architectural baseline: interface contracts and architecture rules, consistency between specification, design and code, and contract-based interface testing. Design generation itself does not count.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [Spec Kit](https://github.com/github/spec-kit) | Tool or CLI | MIT |
| [code-review-graph](https://github.com/tirth8205/code-review-graph) | Tool or CLI | MIT |
| [Elephant Goldfish Model (EGM)](https://github.com/google/elephant-goldfish-model) | Integration | Apache-2.0 |
| [Keploy](https://github.com/keploy/keploy) | Tool or CLI | Apache-2.0 |
| [Hurl](https://github.com/Orange-OpenSource/hurl) | Tool or CLI | Apache-2.0 |
| [Bytebase](https://github.com/bytebase/bytebase) | Application or platform | Not specified |
| [MCP Inspector](https://github.com/modelcontextprotocol/inspector) | Tool or CLI | Not specified |
| [Karate](https://github.com/karatelabs/karate) | Framework | MIT |
| [MockServer](https://github.com/mock-server/mockserver-monorepo) | Service or environment | Apache-2.0 |
| [ArchUnit](https://github.com/TNG/ArchUnit) | Library or SDK | Apache-2.0 |
| [Schemathesis](https://github.com/schemathesis/schemathesis) | Tool or CLI | MIT |
| [Spectral](https://github.com/stoplightio/spectral) | Tool or CLI | Apache-2.0 |
| [Deptrac](https://github.com/deptrac/deptrac) | Tool or CLI | MIT |
| [RESTler](https://github.com/microsoft/restler-fuzzer) | Tool or CLI | MIT |
| [PR Lens](https://github.com/coldteadotai/pr-lens) | Integration | MIT |
| [Pact](https://github.com/pact-foundation/pact-ruby) | Library or SDK | MIT |
| [Microcks](https://github.com/microcks/microcks) | Tool or CLI | Apache-2.0 |
| [Redocly CLI](https://github.com/Redocly/redocly-cli) | Tool or CLI | MIT |
| [oasdiff](https://github.com/oasdiff/oasdiff) | Tool or CLI | Apache-2.0 |
| [Aegis Method Pack](https://github.com/GanyuanRan/Aegis) | Integration | MIT |
| [ArchUnitNET](https://github.com/TNG/ArchUnitNET) | Library or SDK | Apache-2.0 |
| [CATS](https://github.com/Endava/cats) | Tool or CLI | Apache-2.0 |
| [Import Linter](https://github.com/import-linter/import-linter) | Tool or CLI | BSD-2-Clause |
| [PHP Architecture Tester](https://github.com/carlosas/phpat) | Tool or CLI | MIT |
| [Testsigma](https://github.com/testsigmahq/testsigma) | Application or platform | Apache-2.0 |
| [STRIDE-GPT](https://github.com/mrwadams/stride-gpt) | Application or platform | MIT |
| [vacuum](https://github.com/daveshanley/vacuum) | Tool or CLI | MIT |
| [Data Contract CLI](https://github.com/datacontract/datacontract-cli) | Tool or CLI | MIT |
| [WHartTest](https://github.com/MGdaasLab/WHartTest) | Application or platform | Not specified |
| [PHPArkitect](https://github.com/phparkitect/arkitect) | Library or SDK | MIT |
| [EvoMaster](https://github.com/WebFuzzing/EvoMaster) | Tool or CLI | LGPL-3.0 |
| [Grim Prompter](https://github.com/jmanico/grim-prompter) | Integration | MIT |
| [Pact Broker](https://github.com/pact-foundation/pact_broker) | Application or platform | MIT |
| [Portman](https://github.com/apideck-libraries/portman) | Tool or CLI | Apache-2.0 |
| [go-arch-lint](https://github.com/fe3dback/go-arch-lint) | Tool or CLI | MIT |
| [PactumJS](https://github.com/pactumjs/pactum) | Tool or CLI | MIT |
| [Hammox](https://github.com/msz/hammox) | Library or SDK | Apache-2.0 |
| [AREX](https://github.com/arextest/arex-agent-java) | Tool or CLI | Apache-2.0 |
| [ArchUnitTS](https://github.com/LukasNiessen/ArchUnitTS) | Library or SDK | MIT |
| [ArchUnitPython](https://github.com/LukasNiessen/ArchUnitPython) | Library or SDK | MIT |
| [Steiger](https://github.com/feature-sliced/steiger) | Tool or CLI | MIT |
| [Specmatic](https://github.com/specmatic/specmatic) | Tool or CLI | MIT |
| [openapi-cop](https://github.com/EXXETA/openapi-cop) | Tool or CLI | MIT |
| [openapi-changes](https://github.com/pb33f/openapi-changes) | Tool or CLI | Apache-2.0 |
| [Threat Modeling Skill](https://github.com/fr33d3m0n/threat-modeling) | Integration | BSD-3-Clause |
| [Shamash](https://github.com/aalsanie/shamash) | Tool or CLI | AGPL-3.0 |
| [Threat Designer](https://github.com/awslabs/threat-designer) | Application or platform | Apache-2.0 |
| [ApiCat](https://github.com/apicat/apicat) | Application or platform | Not specified |
| [brain0](https://github.com/Brain0-ai/brain0) | Tool or CLI | Apache-2.0 |
| [rev-dep](https://github.com/jayu/rev-dep) | Tool or CLI | MIT |
| [gograph](https://github.com/ozgurcd/gograph) | Tool or CLI | MIT |
| [WuppieFuzz](https://github.com/TNO-S3/WuppieFuzz) | Tool or CLI | Apache-2.0 |
| [openapi&#95;first](https://github.com/ahx/openapi_first) | Library or SDK | MIT |
| [GraphQLer](https://github.com/omar2535/GraphQLer) | Tool or CLI | MIT |
| [drift](https://github.com/fiberplane/drift) | Tool or CLI | MIT |
| [ArchUnitRust](https://github.com/dragonsec-ai/ArchUnitRust) | Library or SDK | MIT |
| [Architecture Review Agent Sample](https://github.com/Azure-Samples/agent-architecture-review-sample) | Application or platform | MIT |
| [CoDD](https://github.com/yohey-w/codd-dev) | Integration | MIT |
| [Genesis Map](https://github.com/GenesisAgentInfra/genesis) | Integration | Apache-2.0 |
| [AI TestMind](https://github.com/bobby-sheng/aitestmind) | Application or platform | Not specified |
| [API-TestPilot](https://github.com/walker0012025/API-TestPilot) | Tool or CLI | Apache-2.0 |
| [Walden](https://github.com/andrearaponi/walden) | Tool or CLI | Apache-2.0 |
| [Bylaws](https://github.com/theblixguy/swift-bylaws) | Tool or CLI | MIT |
| [Sentinel](https://github.com/proffesor-for-testing/sentinel-api-testing) | Application or platform | MIT |
| [Beet](https://github.com/isa-group/Beet) | Tool or CLI | GPL-3.0 |
| [DocGuard](https://github.com/raccioly/docguard) | Tool or CLI | MIT |
| [spec-kit-reconcile](https://github.com/stn1slv/spec-kit-reconcile) | Integration | MIT |
| [Atalanta](https://github.com/atalantahq/atalanta) | Tool or CLI | AGPL-3.0 |
| [Spec Kit Retrospective](https://github.com/emi-dm/spec-kit-retrospective) | Integration | MIT |
| [CASCADE](https://github.com/TobiasKiecker/CASCADE) | Tool or CLI | MIT |
| [Spec Growth Engine](https://github.com/grabow/spec-growth-engine) | Integration | Apache-2.0 |

### Feature care

Verifying that a feature behaves as specified and that its tests really test it: test case quality review, functional, integration and end-to-end testing, and compatibility or performance checks at the feature level. Function-level unit tests belong to Code care.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [Playwright](https://github.com/microsoft/playwright) | Framework | Apache-2.0 |
| [Cypress](https://github.com/cypress-io/cypress) | Framework | MIT |
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | Integration | Apache-2.0 |
| [k6](https://github.com/grafana/k6) | Tool or CLI | AGPL-3.0 |
| [Locust](https://github.com/locustio/locust) | Tool or CLI | MIT |
| [Appium](https://github.com/appium/appium) | Framework | Apache-2.0 |
| [Maestro](https://github.com/mobile-dev-inc/Maestro) | Framework | Apache-2.0 |
| [Playwright CLI](https://github.com/microsoft/playwright-cli) | Integration | Apache-2.0 |
| [Midscene.js](https://github.com/web-infra-dev/midscene) | Framework | MIT |
| [e2e](https://github.com/e2e-inc/e2e) | Framework | Apache-2.0 |
| [Detox](https://github.com/wix/Detox) | Framework | MIT |
| [Karate](https://github.com/karatelabs/karate) | Framework | MIT |
| [axe-core](https://github.com/dequelabs/axe-core) | Library or SDK | MPL-2.0 |
| [Gatling](https://github.com/gatling/gatling) | Tool or CLI | Apache-2.0 |
| [agent-device](https://github.com/callstack/agent-device) | Service or environment | MIT |
| [Shortest](https://github.com/antiwork/shortest) | Framework | MIT |
| [Playwright MCP Server (executeautomation)](https://github.com/executeautomation/mcp-playwright) | Integration | MIT |
| [mobile-agent-testers](https://github.com/pierridotite/mobile-agent-testers) | Tool or CLI | MIT |
| [TestSprite CLI](https://github.com/TestSprite/testsprite-cli) | Tool or CLI | Apache-2.0 |
| [Pa11y](https://github.com/pa11y/pa11y) | Tool or CLI | LGPL-3.0 |
| [Bombadil](https://github.com/antithesishq/bombadil) | Tool or CLI | MIT |
| [CodeceptJS](https://github.com/codeceptjs/CodeceptJS) | Framework | MIT |
| [Magnitude](https://github.com/magnitudedev/browser-agent) | Framework | Apache-2.0 |
| [tox](https://github.com/tox-dev/tox) | Tool or CLI | MIT |
| [jest-image-snapshot](https://github.com/americanexpress/jest-image-snapshot) | Library or SDK | Apache-2.0 |
| [behave](https://github.com/behave/behave) | Framework | Not specified |
| [Expect](https://github.com/millionco/expect) | Integration | Not specified |
| [QA Wolf CLI](https://github.com/qawolf/cli) | Tool or CLI | Apache-2.0 |
| [Argent](https://github.com/software-mansion/argent) | Tool or CLI | Apache-2.0 |
| [Cucumber Common Components](https://github.com/cucumber/common) | Library or SDK | MIT |
| [Vibium](https://github.com/VibiumDev/vibium) | Tool or CLI | Apache-2.0 |
| [tapflow](https://github.com/jo-duchan/tapflow) | Application or platform | MIT |
| [Loki](https://github.com/oblador/loki) | Tool or CLI | MIT |
| [Bug0 AI](https://github.com/bug0inc/qa-agent) | Library or SDK | Not specified |
| [reg-suit](https://github.com/reg-viz/reg-suit) | Tool or CLI | MIT |
| [Hercules](https://github.com/test-zeus-ai/testzeus-hercules) | Tool or CLI | Apache-2.0 |
| [Testsigma](https://github.com/testsigmahq/testsigma) | Application or platform | Apache-2.0 |
| [Munk](https://github.com/chaxiu/munk-ai) | Tool or CLI | Apache-2.0 |
| [WHartTest](https://github.com/MGdaasLab/WHartTest) | Application or platform | Not specified |
| [Alumnium](https://github.com/alumnium-hq/alumnium) | Library or SDK | MIT |
| [agent-qa](https://github.com/vostride/agent-qa) | Tool or CLI | Not specified |
| [undercover](https://github.com/grodowski/undercover) | Tool or CLI | MIT |
| [IBM Equal Access Accessibility Checker](https://github.com/IBMa/equal-access) | Tool or CLI | Apache-2.0 |
| [openai-testing-agent-demo](https://github.com/openai/openai-testing-agent-demo) | Application or platform | Not specified |
| [Argos](https://github.com/argos-ci/argos) | Application or platform | MIT |
| [Guidepup](https://github.com/guidepup/guidepup) | Library or SDK | MIT |
| [Optics Framework](https://github.com/mozarkai/optics-framework) | Framework | Apache-2.0 |
| [Mobilewright](https://github.com/mobile-next/mobilewright) | Framework | Apache-2.0 |
| [flutter-skill](https://github.com/ai-dashboad/flutter-skill) | Integration | MIT |
| [OpenLore](https://github.com/clay-good/OpenLore) | Tool or CLI | MIT |
| [TestDriver](https://github.com/testdriverai/testdriverai) | Framework | Not specified |
| [agentic-playwright](https://github.com/idavidov13/agentic-playwright) | Framework | MIT |
| [FinalRun Agent](https://github.com/droid-ash/finalrun-agent) | Tool or CLI | Apache-2.0 |
| [Telescope](https://github.com/cloudflare/telescope) | Tool or CLI | Not specified |
| [Astra](https://github.com/Echoxiawan/Astra) | Application or platform | Apache-2.0 |
| [Kane CLI](https://github.com/LambdaTest/kane-cli) | Tool or CLI | Apache-2.0 |
| [agent-workspace-linux](https://github.com/agent-sh/agent-workspace-linux) | Service or environment | MIT |
| [web-agent-testers](https://github.com/pierridotite/web-agent-testers) | Tool or CLI | MIT |
| [Jumpstarter](https://github.com/jumpstarter-dev/jumpstarter) | Framework | Apache-2.0 |
| [LMeterX](https://github.com/MigoXLab/LMeterX) | Application or platform | Apache-2.0 |
| [Khaos](https://github.com/aleksandarskrbic/khaos) | Tool or CLI | Apache-2.0 |
| [rspec-tracer](https://github.com/avmnu-sng/rspec-tracer) | Tool or CLI | MIT |
| [dotnet-slopwatch](https://github.com/Aaronontheweb/dotnet-slopwatch) | Tool or CLI | Apache-2.0 |
| [AutoGenesis](https://github.com/microsoft/AutoGenesis) | Framework | Not specified |
| [Descartes](https://github.com/STAMP-project/pitest-descartes) | Tool or CLI | LGPL-3.0 |
| [QuickE2E](https://github.com/dmoka/quicke2e) | Tool or CLI | MIT |
| [Captain](https://github.com/rwx-research/captain) | Tool or CLI | MIT |
| [tauri-pilot](https://github.com/mpiton/tauri-pilot) | Tool or CLI | MIT |
| [Test Smell Detector](https://github.com/TestSmells/TestSmellDetector) | Tool or CLI | GPL-3.0 |
| [EchoBench](https://github.com/Echoxiawan/echobench) | Application or platform | Apache-2.0 |
| [git-ai-test-flow](https://github.com/kilimm/git-ai-test-flow) | Application or platform | MIT |
| [Sorify](https://github.com/rakutentech/sorify) | Application or platform | Apache-2.0 |
| [PyNose](https://github.com/JetBrains-Research/PyNose) | Integration | Apache-2.0 |
| [pytest-sentry](https://github.com/getsentry/pytest-sentry) | Integration | BSD-2-Clause |
| [claude-web-test-harness](https://github.com/Hxin725/claude-web-test-harness) | Framework | MIT |
| [Suitest](https://github.com/suiflex/suitest) | Application or platform | Apache-2.0 |
| [Agentic Test Explorer](https://github.com/srbarrios/agentic-test-explorer) | Framework | MIT |
| [e2e-skills](https://github.com/voidmatcha/e2e-skills) | Tool or CLI | Apache-2.0 |
| [wardenIQ](https://github.com/adlerqa/wardeniq) | Application or platform | MIT |
| [Atalanta](https://github.com/atalantahq/atalanta) | Tool or CLI | AGPL-3.0 |
| [WebTestPilot](https://github.com/code-philia/WebTestPilot) | Tool or CLI | Other |
| [Test-Agent](https://github.com/Wool-xing/Test-Agent) | Framework | MIT |
| [Smart-AI-Bot](https://github.com/rejigtian/Smart-AI-Bot) | Application or platform | MIT |
| [cairn](https://github.com/team-poem/cairn) | Framework | MIT |
| [podium-mcp](https://github.com/hoainho/podium-mcp) | Integration | MIT |
| [MonkeyTester](https://github.com/monkeytestai/monkeytester) | Tool or CLI | Apache-2.0 |
| [qa.army](https://github.com/QA-army/qa.army) | Application or platform | AGPL-3.0 |
| [mendwright](https://github.com/saadbuilt/mendwright) | Library or SDK | MIT |

### Code care

Checking the code change and what derives from it: prevention before code is produced, agent guardrails and sandboxes, static analysis and deterministic rules, AI code review and semantic defect detection, unit test generation, mutation testing, fuzzing, formal verification and penetration testing of software.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [gstack](https://github.com/garrytan/gstack) | Integration | MIT |
| [security-audit-skill](https://github.com/cloudflare/security-audit-skill) | Integration | MIT |
| [Strix](https://github.com/usestrix/strix) | Framework | Apache-2.0 |
| [Open Code Review](https://github.com/alibaba/open-code-review) | Tool or CLI | Apache-2.0 |
| [Shannon](https://github.com/KeygraphHQ/shannon) | Application or platform | AGPL-3.0 |
| [ARTEX](https://github.com/BaaRai/ARTEX) | Application or platform | AGPL-3.0 |
| [Ruff](https://github.com/astral-sh/ruff) | Tool or CLI | MIT |
| [reverse-skill](https://github.com/zhaoxuya520/reverse-skill) | Integration | MIT |
| [Trivy](https://github.com/aquasecurity/trivy) | Tool or CLI | Apache-2.0 |
| [Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | Integration | MIT |
| [ShellCheck](https://github.com/koalaman/shellcheck) | Tool or CLI | GPL-3.0 |
| [PentAGI](https://github.com/vxcontrol/pentagi) | Application or platform | MIT |
| [Codex plugin for Claude Code (codex-plugin-cc)](https://github.com/openai/codex-plugin-cc) | Integration | Apache-2.0 |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Tool or CLI | MIT |
| [SkillSpector](https://github.com/NVIDIA/SkillSpector) | Tool or CLI | Apache-2.0 |
| [ESLint](https://github.com/eslint/eslint) | Tool or CLI | MIT |
| [Oxc (oxlint)](https://github.com/oxc-project/oxc) | Tool or CLI | MIT |
| [OpenShell](https://github.com/ai-openshell/openshell) | Service or environment | Apache-2.0 |
| [Keploy](https://github.com/keploy/keploy) | Tool or CLI | Apache-2.0 |
| [golangci-lint](https://github.com/golangci/golangci-lint) | Tool or CLI | GPL-3.0 |
| [GoReplay](https://github.com/probelabs/goreplay) | Tool or CLI | Not specified |
| [OpenSandbox](https://github.com/opensandbox-group/OpenSandbox) | Service or environment | Apache-2.0 |
| [Semgrep](https://github.com/semgrep/semgrep) | Tool or CLI | LGPL-2.1 |
| [PR Agent (pr-agent)](https://github.com/The-PR-Agent/pr-agent) | Tool or CLI | MIT |
| [ast-grep](https://github.com/ast-grep/ast-grep) | Tool or CLI | MIT |
| [PentestGPT](https://github.com/GreyDGL/PentestGPT) | Framework | MIT |
| [E2B](https://github.com/e2b-dev/E2B) | Service or environment | Apache-2.0 |
| [React Doctor](https://github.com/millionco/react-doctor) | Tool or CLI | Not specified |
| [Codex Security](https://github.com/openai/codex-security) | Tool or CLI | Apache-2.0 |
| [CubeSandbox](https://github.com/TencentCloud/CubeSandbox) | Service or environment | Not specified |
| [Grype](https://github.com/anchore/grype) | Tool or CLI | Apache-2.0 |
| [Knip](https://github.com/webpro-nl/knip) | Tool or CLI | ISC |
| [Hadolint](https://github.com/hadolint/hadolint) | Tool or CLI | GPL-3.0 |
| [OSV-Scanner](https://github.com/google/osv-scanner) | Tool or CLI | Apache-2.0 |
| [CodeQL](https://github.com/github/codeql) | Service or environment | MIT |
| [Failproof](https://github.com/FailproofAI/failproofai) | Tool or CLI | Not specified |
| [100x Engineer Skill](https://github.com/DeadInternetStudios/100x-engineer-skill) | Integration | MIT |
| [Monty](https://github.com/pydantic/monty) | Library or SDK | MIT |
| [Sandcastle](https://github.com/mattpocock/sandcastle) | Framework | MIT |
| [Microsandbox](https://github.com/superradcompany/microsandbox) | Service or environment | Apache-2.0 |
| [Hypothesis](https://github.com/HypothesisWorks/hypothesis) | Library or SDK | Not specified |
| [Checkov](https://github.com/bridgecrewio/checkov) | Tool or CLI | Apache-2.0 |
| [Trail of Bits Skills](https://github.com/trailofbits/skills) | Integration | CC-BY-SA-4.0 |
| [deepsec](https://github.com/vercel-labs/deepsec) | Tool or CLI | Apache-2.0 |
| [Anthropic Sandbox Runtime (srt)](https://github.com/anthropics/sandbox-runtime) | Tool or CLI | Apache-2.0 |
| [Bandit](https://github.com/PyCQA/bandit) | Tool or CLI | Apache-2.0 |
| [Defending Code Reference Harness](https://github.com/anthropics/defending-code-reference-harness) | Tool or CLI | Not specified |
| [AI-Infra-Guard (A.I.G)](https://github.com/Tencent/AI-Infra-Guard) | Tool or CLI | Apache-2.0 |
| [Cairn](https://github.com/oritera/Cairn) | Framework | AGPL-3.0 |
| [Claude Code Security Review](https://github.com/anthropics/claude-code-security-review) | Tool or CLI | MIT |
| [smolvm](https://github.com/smol-machines/smolvm) | Service or environment | Apache-2.0 |
| [DeepAudit](https://github.com/lintsinghua/DeepAudit) | Application or platform | AGPL-3.0 |
| [zizmor](https://github.com/zizmorcore/zizmor) | Tool or CLI | MIT |
| [Brakeman](https://github.com/presidentbeef/brakeman) | Tool or CLI | Not specified |
| [Open Multi-Agent (OMA)](https://github.com/open-multi-agent/open-multi-agent) | Framework | MIT |
| [AFL++](https://github.com/AFLplusplus/AFLplusplus) | Tool or CLI | AGPL-3.0 |
| [ARTEX Global Edition](https://github.com/jiwoochris/artex-global) | Application or platform | AGPL-3.0 |
| [Agent Governance Toolkit](https://github.com/microsoft/agent-governance-toolkit) | Framework | MIT |
| [anti-slop (dmmulroy)](https://github.com/dmmulroy/anti-slop) | Library or SDK | MIT |
| [jscpd](https://github.com/kucherenko/jscpd) | Tool or CLI | MIT |
| [AIO Sandbox (agent-infra/sandbox)](https://github.com/agent-infra/sandbox) | Service or environment | Apache-2.0 |
| [dcg (Destructive Command Guard)](https://github.com/Dicklesworthstone/destructive_command_guard) | Tool or CLI | Not specified |
| [Agentic Bug Hunter](https://github.com/awarexone/Agentic-Bug-Hunter) | Tool or CLI | MIT |
| [OpenHack](https://github.com/openhackai/OpenHack) | Application or platform | AGPL-3.0 |
| [Sandstorm](https://github.com/deeplethe/sandstorm) | Service or environment | Apache-2.0 |
| [nono](https://github.com/nolabs-ai/nono) | Tool or CLI | Apache-2.0 |
| [fallow](https://github.com/fallow-rs/fallow) | Tool or CLI | MIT |
| [fast-check](https://github.com/dubzzz/fast-check) | Library or SDK | MIT |
| [Vulture](https://github.com/jendrikseipp/vulture) | Tool or CLI | MIT |
| [Coral](https://github.com/withcoral/coral) | Service or environment | Apache-2.0 |
| [agent-sandbox (Kubernetes SIG Apps)](https://github.com/kubernetes-sigs/agent-sandbox) | Service or environment | Apache-2.0 |
| [agentOS](https://github.com/rivet-dev/agentos) | Service or environment | Apache-2.0 |
| [Hyperlight](https://github.com/hyperlight-dev/hyperlight) | Library or SDK | Apache-2.0 |
| [CyberStrike](https://github.com/CyberStrikeus/CyberStrike) | Application or platform | AGPL-3.0 |
| [Verus](https://github.com/verus-lang/verus) | Tool or CLI | MIT |
| [ChatGPT-CodeReview](https://github.com/anc95/ChatGPT-CodeReview) | Tool or CLI | ISC |
| [ARTEX (RuoJi6)](https://github.com/RuoJi6/ARTEX) | Application or platform | AGPL-3.0 |
| [Microsoft Application Inspector](https://github.com/microsoft/ApplicationInspector) | Tool or CLI | MIT |
| [Bombadil](https://github.com/antithesishq/bombadil) | Tool or CLI | MIT |
| [Desloppify](https://github.com/peteromallet/desloppify) | Tool or CLI | Not specified |
| [Stop That Shit](https://github.com/lennney/stop-that-shit) | Integration | MIT |
| [RAPTOR](https://github.com/gadievron/raptor) | Framework | Not specified |
| [VulnClaw](https://github.com/Netw0rkNoob/VulnClaw) | Tool or CLI | MIT |
| [RedAmon](https://github.com/samugit83/redamon) | Framework | MIT |
| [@shadcn/lint](https://github.com/shadcn-ui/lint) | Integration | MIT |
| [AgentENV (AENV)](https://github.com/kvcache-ai/AgentENV) | Service or environment | MIT |
| [Pentest Swarm](https://github.com/Armur-Ai/Pentest-Swarm-AI) | Tool or CLI | AGPL-3.0 |
| [Dafny](https://github.com/dafny-lang/dafny) | Tool or CLI | Not specified |
| [OneCLI](https://github.com/onecli/onecli) | Tool or CLI | Apache-2.0 |
| [Betterleaks](https://github.com/betterleaks/betterleaks) | Tool or CLI | MIT |
| [Opengrep](https://github.com/opengrep/opengrep) | Service or environment | LGPL-2.1 |
| [StrykerJS](https://github.com/stryker-mutator/stryker-js) | Tool or CLI | Apache-2.0 |
| [TLA+ Tools](https://github.com/tlaplus/tlaplus) | Tool or CLI | MIT |
| [PentestAgent](https://github.com/GH05TCREW/pentestagent) | Framework | MIT |
| [Snyk Agent Scan](https://github.com/snyk/agent-scan) | Tool or CLI | Apache-2.0 |
| [Visa Vulnerability Agentic Harness (VVAH)](https://github.com/visa/visa-vulnerability-agentic-harness) | Tool or CLI | Not specified |
| [Microsoft eXecution Container (MXC)](https://github.com/microsoft/mxc) | Service or environment | MIT |
| [sapper-v2](https://github.com/N1nEmAn/sapper-v2) | Framework | Not specified |
| [Mantis](https://github.com/google/mantis) | Tool or CLI | Apache-2.0 |
| [Deep Eye](https://github.com/zakirkun/deep-eye) | Tool or CLI | Not specified |
| [Millennium Harness](https://github.com/sahibzada-allahyar/Formal-Verification-RSI) | Tool or CLI | MIT |
| [Cisco Skill Scanner](https://github.com/cisco-ai-defense/skill-scanner) | Tool or CLI | Not specified |
| [Bearer CLI](https://github.com/Bearer/bearer) | Tool or CLI | Not specified |
| [tirith](https://github.com/sheeki03/tirith) | Tool or CLI | AGPL-3.0 |
| [BoxLite](https://github.com/boxlite-ai/boxlite) | Service or environment | Apache-2.0 |
| [Shepherd](https://github.com/shepherd-agents/shepherd) | Service or environment | MIT |
| [Gondolin Agent Sandbox](https://github.com/earendil-works/gondolin) | Library or SDK | Apache-2.0 |
| [Shippie](https://github.com/mattzcarey/shippie) | Tool or CLI | MIT |
| [PR Lens](https://github.com/coldteadotai/pr-lens) | Integration | MIT |
| [zeroboot](https://github.com/zerobootdev/zeroboot) | Service or environment | Apache-2.0 |
| [ToolHive](https://github.com/stacklok/toolhive) | Service or environment | Apache-2.0 |
| [TDD Guard](https://github.com/nizos/tdd-guard) | Integration | MIT |
| [Proptest](https://github.com/proptest-rs/proptest) | Library or SDK | Apache-2.0 |
| [CC Safety Net](https://github.com/kenryu42/cc-safety-net) | Tool or CLI | MIT |
| [Infection](https://github.com/infection/infection) | Tool or CLI | BSD-3-Clause |
| [mutant](https://github.com/mbj/mutant) | Tool or CLI | Not specified |
| [SPACE (Sandboxed Platform for Agentic Code Execution)](https://github.com/perplexityai/SPACE) | Service or environment | Apache-2.0 |
| [Agent Safehouse](https://github.com/eugene1g/agent-safehouse) | Tool or CLI | Apache-2.0 |
| [keypaste](https://github.com/notinferred/keypaste) | Tool or CLI | AGPL-3.0 |
| [Stryker.NET](https://github.com/stryker-mutator/stryker-net) | Tool or CLI | Apache-2.0 |
| [Celesto](https://github.com/CelestoAI/celesto) | Service or environment | Apache-2.0 |
| [0security](https://github.com/0sec-labs/0security) | Tool or CLI | Apache-2.0 |
| [Aikido Safe Chain](https://github.com/AikidoSec/safe-chain) | Tool or CLI | Not specified |
| [Dormice](https://github.com/BitMiracle-AI/Dormice) | Service or environment | Apache-2.0 |
| [Pentest-AI](https://github.com/0xSteph/pentest-ai) | Tool or CLI | MIT |
| [PIT](https://github.com/hcoles/pitest) | Tool or CLI | Apache-2.0 |
| [AI-Codereview-Gitlab](https://github.com/sunmh207/AI-Codereview-Gitlab) | Tool or CLI | Apache-2.0 |
| [Sourcery](https://github.com/sourcery-ai/sourcery) | Application or platform | MIT |
| [Buttercup](https://github.com/trailofbits/buttercup) | Service or environment | AGPL-3.0 |
| [Kodus (kodus-ai)](https://github.com/kodustech/kodus-ai) | Application or platform | Not specified |
| [Xalgorix](https://github.com/xalgorix/xalgorix) | Tool or CLI | Apache-2.0 |
| [Formal Papers](https://github.com/google-deepmind/formal-papers) | Library or SDK | Apache-2.0 |
| [OpenAPPA](https://github.com/archestra-ai/OpenAPPA) | Service or environment | MIT |
| [NeuroSploit](https://github.com/JoasASantos/NeuroSploit) | Framework | MIT |
| [OpenQodex](https://github.com/openqodex/openqodex) | Tool or CLI | Apache-2.0 |
| [mutmut](https://github.com/boxed/mutmut) | Tool or CLI | BSD-3-Clause |
| [DarkMoon](https://github.com/ASCIT31/Dark-Moon) | Application or platform | AGPL-3.0 |
| [Sashiko](https://github.com/sashiko-dev/sashiko) | Tool or CLI | Apache-2.0 |
| [Custom AI Agent (burp-ai-agent)](https://github.com/six2dez/burp-ai-agent) | Integration | MIT |
| [brooks-lint](https://github.com/hyhmrright/brooks-lint) | Integration | MIT |
| [ai-jail](https://github.com/akitaonrails/ai-jail) | Tool or CLI | GPL-3.0 |
| [AgentShield](https://github.com/affaan-m/agentshield) | Tool or CLI | MIT |
| [Recon Skills](https://github.com/uphiago/recon-skills) | Integration | MIT |
| [LuaN1aoAgent](https://github.com/SanMuzZzZz/LuaN1aoAgent) | Framework | AGPL-3.0 |
| [git-lrc](https://github.com/HexmosTech/git-lrc) | Tool or CLI | Not specified |
| [PentesterFlow](https://github.com/PentesterFlow/agent) | Tool or CLI | Apache-2.0 |
| [cargo-mutants](https://github.com/sourcefrog/cargo-mutants) | Tool or CLI | MIT |
| [pip-audit](https://github.com/pypa/pip-audit) | Tool or CLI | Apache-2.0 |
| [PentestCode](https://github.com/s0ld13rr/pentestcode) | Tool or CLI | MIT |
| [LLM SAST Skills](https://github.com/utkusen/sast-skills) | Integration | MIT |
| [CrossHair](https://github.com/pschanely/CrossHair) | Tool or CLI | Not specified |
| [Pynguin](https://github.com/se2p/pynguin) | Tool or CLI | MIT |
| [hackingBuddyGPT](https://github.com/ipa-lab/hackingBuddyGPT) | Framework | MIT |
| [Kingfisher](https://github.com/mongodb/kingfisher) | Tool or CLI | Apache-2.0 |
| [Lean Copilot](https://github.com/lean-dojo/LeanCopilot) | Integration | MIT |
| [guard-skills](https://github.com/amElnagdy/guard-skills) | Integration | MIT |
| [unslop-godot](https://github.com/DeadInternetStudios/unslop-godot) | Integration | MIT |
| [Vibe Security Skill](https://github.com/raroque/vibe-security-skill) | Integration | MIT |
| [ScopeWeaver](https://github.com/cskwork/scopeweaver) | Application or platform | AGPL-3.0 |
| [GuardDog](https://github.com/DataDog/guarddog) | Tool or CLI | Apache-2.0 |
| [AutoCVE](https://github.com/larlarua/AutoCVE) | Application or platform | AGPL-3.0 |
| [VulnHunter](https://github.com/capitalone/VulnHunter) | Tool or CLI | Apache-2.0 |
| [Bernstein](https://github.com/sipyourdrink-ltd/bernstein) | Framework | Apache-2.0 |
| [Prismor](https://github.com/PrismorSec/prismor) | Framework | Apache-2.0 |
| [HOL Guard](https://github.com/hashgraph-online/hol-guard) | Tool or CLI | Apache-2.0 |
| [Nebula](https://github.com/berylliumsec/nebula) | Application or platform | BSD-2-Clause |
| [AIRecon](https://github.com/pikpikcu/airecon) | Tool or CLI | MIT |
| [Cisco MCP Scanner](https://github.com/cisco-ai-defense/mcp-scanner) | Tool or CLI | Apache-2.0 |
| [LLM Sandbox](https://github.com/vndee/llm-sandbox) | Library or SDK | MIT |
| [Specular](https://github.com/specular-org/Specular) | Tool or CLI | Apache-2.0 |
| [PDD Kit](https://github.com/githubnext/pdd-kit) | Integration | MIT |
| [vet (safedep/vet)](https://github.com/safedep/vet) | Tool or CLI | Apache-2.0 |
| [Cybermes](https://github.com/Zyrexnn/Cybermes) | Framework | Apache-2.0 |
| [secfoo](https://github.com/secfoo-com/secfoo) | Tool or CLI | MIT |
| [Claw Patrol](https://github.com/denoland/clawpatrol) | Service or environment | MIT |
| [Clearwing](https://github.com/Lazarus-ai-OSS/clearwing) | Tool or CLI | MIT |
| [h5i](https://github.com/nocompiler-dev/h5i) | Framework | Apache-2.0 |
| [Pipelock](https://github.com/pipelab-org/pipelock) | Service or environment | Apache-2.0 |
| [Audit Skills (RuoJi6)](https://github.com/RuoJi6/audit-skills) | Integration | Not specified |
| [clawk](https://github.com/clawkwork/clawk) | Tool or CLI | Apache-2.0 |
| [Fence](https://github.com/fencesandbox/fence) | Tool or CLI | Apache-2.0 |
| [DevSkim](https://github.com/microsoft/DevSkim) | Tool or CLI | MIT |
| [ephyra](https://github.com/datadog-labs/ephyra) | Library or SDK | MIT |
| [Tracekit](https://github.com/Cygnux-Labs/Tracekit) | Tool or CLI | MIT |
| [破军 Pojun](https://github.com/chu0119/Pojun) | Application or platform | AGPL-3.0 |
| [Wassette](https://github.com/microsoft/wassette) | Service or environment | MIT |
| [junit-quickcheck](https://github.com/pholser/junit-quickcheck) | Library or SDK | MIT |
| [Cain](https://github.com/cdxiaodong/cain-agent) | Framework | Apache-2.0 |
| [Vibe](https://github.com/lynaghk/vibe) | Tool or CLI | MIT |
| [Skylos](https://github.com/duriantaco/skylos) | Tool or CLI | Apache-2.0 |
| [Plumb](https://github.com/Exploit-Garbage/Plumb) | Framework | Apache-2.0 |
| [rapid](https://github.com/flyingmutant/rapid) | Library or SDK | MPL-2.0 |
| [StreamData](https://github.com/whatyouhide/stream_data) | Library or SDK | Not specified |
| [DefenseClaw](https://github.com/cisco-ai-defense/defenseclaw) | Framework | Apache-2.0 |
| [iron-proxy](https://github.com/paradigmxyz/iron-proxy) | Service or environment | Apache-2.0 |
| [HackerAI](https://github.com/hackerai-tech/hackerai) | Application or platform | Not specified |
| [NVX](https://github.com/microsoft/nvx) | Service or environment | MIT |
| [Code Audit Skill](https://github.com/3stoneBrother/code-audit) | Integration | Not specified |
| [EvoSuite](https://github.com/EvoSuite/evosuite) | Tool or CLI | LGPL-3.0 |
| [shuru](https://github.com/superhq-ai/shuru) | Tool or CLI | Apache-2.0 |
| [Anti Slop](https://github.com/peakoss/anti-slop) | Tool or CLI | AGPL-3.0 |
| [Atomic](https://github.com/bastani-inc/atomic) | Framework | Not specified |
| [audit (evilsocket)](https://github.com/evilsocket/audit) | Tool or CLI | MIT |
| [hoop](https://github.com/hoophq/hoop) | Service or environment | MIT |
| [Ghost Security Reaper](https://github.com/ghostsecurity/reaper) | Tool or CLI | Apache-2.0 |
| [Sno Agent Skills](https://github.com/sno-ai/agent-skills) | Integration | Apache-2.0 |
| [Strands Box](https://github.com/strands-agents/box) | Tool or CLI | Apache-2.0 |
| [Ship Safe](https://github.com/asamassekou10/ship-safe) | Tool or CLI | MIT |
| [Hound](https://github.com/scabench-org/hound) | Tool or CLI | Not specified |
| [Mull](https://github.com/mull-project/mull) | Tool or CLI | Apache-2.0 |
| [lockfile-lint](https://github.com/lirantal/lockfile-lint) | Tool or CLI | Apache-2.0 |
| [coop](https://github.com/trailofbits/coop) | Tool or CLI | Apache-2.0 |
| [aislop](https://github.com/scanaislop/aislop) | Tool or CLI | MIT |
| [OpenAnt](https://github.com/knostic/OpenAnt) | Tool or CLI | Apache-2.0 |
| [Slopo](https://github.com/rafal-qa/slopo) | Tool or CLI | AGPL-3.0 |
| [Coi (Code on Incus)](https://github.com/coipond/coi) | Tool or CLI | MIT |
| [Code-Review-GPT-Gitlab](https://github.com/mimo-x/Code-Review-GPT-Gitlab) | Tool or CLI | MIT |
| [Gemini CLI Security extension](https://github.com/gemini-cli-extensions/security) | Integration | Apache-2.0 |
| [DeepZero](https://github.com/416rehman/DeepZero) | Tool or CLI | MIT |
| [ARTEMIS](https://github.com/Stanford-Trinity/ARTEMIS) | Framework | Apache-2.0 |
| [BreachWeave](https://github.com/m-sec-org/BreachWeave) | Framework | Apache-2.0 |
| [OpenHack (Hadrian)](https://github.com/hadriansecurity/OpenHack) | Framework | MIT |
| [Grim Prompter](https://github.com/jmanico/grim-prompter) | Integration | MIT |
| [JQF](https://github.com/rohanpadhye/JQF) | Framework | BSD-2-Clause |
| [Hedgehog](https://github.com/hedgehogqa/haskell-hedgehog) | Library or SDK | Not specified |
| [SonarQube MCP Server](https://github.com/SonarSource/sonarqube-mcp-server) | Integration | Not specified |
| [Packj](https://github.com/ossillate-inc/packj) | Tool or CLI | AGPL-3.0 |
| [SolonGate Agent Security](https://github.com/solongate/agent-security) | Tool or CLI | Apache-2.0 |
| [IronCurtain](https://github.com/provos/ironcurtain) | Framework | Apache-2.0 |
| [PR-AF](https://github.com/Agent-Field/pr-af) | Tool or CLI | Not specified |
| [Pentest Harness](https://github.com/S1N6H/pentest-harness) | Application or platform | MIT |
| [Cosmic Ray](https://github.com/sixty-north/cosmic-ray) | Tool or CLI | MIT |
| [Sandlock](https://github.com/multikernel/sandlock) | Tool or CLI | Apache-2.0 |
| [Vestige](https://github.com/samvallad33/vestige) | Tool or CLI | AGPL-3.0 |
| [Transilience AI Community Security Tools](https://github.com/transilienceai/communitytools) | Integration | MIT |
| [Matchlock](https://github.com/jingkaihe/matchlock) | Tool or CLI | MIT |
| [yolobox](https://github.com/finbarr/yolobox) | Tool or CLI | MIT |
| [shrink-anything](https://github.com/EL4CTEO/shrink-anything) | Tool or CLI | Apache-2.0 |
| [AgentSafe](https://github.com/decionis/agentsafe) | Framework | Apache-2.0 |
| [Anamnesis](https://github.com/SeanHeelan/anamnesis-release) | Tool or CLI | Not specified |
| [SandBase Harness](https://github.com/sandbaseai/sandbase-harness) | Service or environment | Apache-2.0 |
| [GOPTER](https://github.com/leanovate/gopter) | Library or SDK | MIT |
| [abide](https://github.com/coldteadotai/abide) | Integration | MIT |
| [Bug Hunter](https://github.com/codexstar69/bug-hunter) | Integration | MIT |
| [AI Review (Nikita-Filonov/ai-review)](https://github.com/Nikita-Filonov/ai-review) | Tool or CLI | Apache-2.0 |
| [Semia](https://github.com/berabuddies/Semia) | Tool or CLI | Apache-2.0 |
| [Adrian (Adrian-OSS)](https://github.com/secureagentics/Adrian-OSS) | Tool or CLI | Apache-2.0 |
| [AgentBox](https://github.com/madarco/agentbox) | Tool or CLI | MIT |
| [CybeDefend](https://github.com/CybeDefend/cybedefend) | Framework | AGPL-3.0 |
| [gpt3&#95;security&#95;vulnerability&#95;scanner](https://github.com/chris-koch-penn/gpt3_security_vulnerability_scanner) | Tool or CLI | Not specified |
| [Randoop](https://github.com/randoop/randoop) | Tool or CLI | MIT |
| [@cloudflare/oxlint-config](https://github.com/cloudflare/oxlint-config) | Library or SDK | Apache-2.0 |
| [Muter](https://github.com/muter-mutation-testing/muter) | Tool or CLI | MIT |
| [AREX](https://github.com/arextest/arex-agent-java) | Tool or CLI | Apache-2.0 |
| [Mitsu](https://github.com/ARCANGEL0/Mitsu) | Framework | MIT |
| [ESBMC](https://github.com/esbmc/esbmc) | Tool or CLI | Not specified |
| [poutine](https://github.com/boostsecurityio/poutine) | Tool or CLI | Apache-2.0 |
| [Zen-AI-Pentest](https://github.com/SHAdd0WTAka/Zen-Ai-Pentest) | Framework | MIT |
| [REDCELL](https://github.com/martian56/redcell) | Application or platform | MIT |
| [Gemini CLI Code Review extension](https://github.com/gemini-cli-extensions/code-review) | Integration | Apache-2.0 |
| [Gremlins](https://github.com/go-gremlins/gremlins) | Tool or CLI | Apache-2.0 |
| [Flounder](https://github.com/adshao/flounder) | Integration | AGPL-3.0 |
| [AIDA](https://github.com/Vasco0x4/AIDA) | Framework | AGPL-3.0 |
| [code-review-gate-skill](https://github.com/kyy-logs/code-review-gate-skill) | Integration | MIT |
| [DockSec](https://github.com/OWASP/DockSec) | Tool or CLI | MIT |
| [Lean 4 Skills](https://github.com/cameronfreer/lean4-skills) | Integration | MIT |
| [SkillShield](https://github.com/skillshield-hq/skillshield) | Tool or CLI | MIT |
| [Fuck&#95;My&#95;Shit&#95;Mountain](https://github.com/XiNian-dada/Fuck_My_Shit_Mountain) | Integration | MIT |
| [statewright](https://github.com/statewright/statewright) | Framework | Not specified |
| [stereOS](https://github.com/papercomputeco/stereOS) | Service or environment | Not specified |
| [Cordum](https://github.com/cordum-io/cordum) | Framework | Not specified |
| [kern](https://github.com/getkern/kern) | Service or environment | Apache-2.0 |
| [AEGIS (Justin0504)](https://github.com/Justin0504/Aegis) | Tool or CLI | MIT |
| [Gito](https://github.com/Nayjest/Gito) | Tool or CLI | MIT |
| [nah](https://github.com/manuelschipper/nah) | Tool or CLI | MIT |
| [agentgg](https://github.com/agentgg-dev/agentgg) | Tool or CLI | Apache-2.0 |
| [Mira](https://github.com/miracodeai/mira) | Application or platform | Apache-2.0 |
| [Ghost Security Skills](https://github.com/ghostsecurity/skills) | Integration | Apache-2.0 |
| [sandvault](https://github.com/webcoyote/sandvault) | Tool or CLI | Apache-2.0 |
| [BoxPwnr](https://github.com/0ca/BoxPwnr) | Framework | AGPL-3.0 |
| [SILENTCHAIN AI Community Edition](https://github.com/silentchainai/SILENTCHAIN) | Integration | Not specified |
| [Vet (imbue-ai/vet)](https://github.com/imbue-ai/vet) | Tool or CLI | AGPL-3.0 |
| [emisar](https://github.com/AndrewDryga/emisar) | Tool or CLI | Not specified |
| [RepoAudit](https://github.com/PurCL/RepoAudit) | Tool or CLI | Not specified |
| [Scavenger](https://github.com/naver/scavenger) | Tool or CLI | Apache-2.0 |
| [IRIS](https://github.com/iris-sast/iris) | Tool or CLI | MIT |
| [Quicksand](https://github.com/microsoft/quicksand) | Library or SDK | MIT |
| [Fuzzcheck](https://github.com/loiclec/fuzzcheck-rs) | Library or SDK | MIT |
| [cargo-crap / crapts](https://github.com/minikin/cargo-crap) | Tool or CLI | MIT |
| [Sponsio](https://github.com/SponsioLabs/Sponsio) | Library or SDK | Apache-2.0 |
| [PHP Code Audit Skill](https://github.com/0xShe/PHP-Code-Audit-Skill) | Integration | Not specified |
| [wxmini-security-audit](https://github.com/sssmmmwww/wxmini-security-audit) | Integration | Not specified |
| [agentsh](https://github.com/canyonroad/agentsh) | Tool or CLI | Apache-2.0 |
| [BugTraceAI](https://github.com/BugTraceAI/BugTraceAI) | Application or platform | Apache-2.0 |
| [Drop](https://github.com/wrr/drop) | Tool or CLI | Apache-2.0 |
| [QCheck](https://github.com/c-cube/qcheck) | Library or SDK | BSD-2-Clause |
| [Supply Chain Firewall](https://github.com/DataDog/supply-chain-firewall) | Tool or CLI | Apache-2.0 |
| [vulnerator-ai](https://github.com/irraz/vulnerator-ai) | Framework | MIT |
| [open-code-review (spencermarx)](https://github.com/spencermarx/open-code-review) | Tool or CLI | Apache-2.0 |
| [Rust standard library verification](https://github.com/model-checking/verify-rust-std) | Service or environment | Not specified |
| [Vibe Pentest](https://github.com/ok-helloworld/vibe-pentest) | Tool or CLI | AGPL-3.0 |
| [OpenGuardrails](https://github.com/openguardrails/openguardrails) | Framework | Apache-2.0 |
| [RedCat](https://github.com/aels/redcat) | Integration | Not specified |
| [AgentSeal](https://github.com/getagentseal/agentseal) | Tool or CLI | Not specified |
| [vbsec](https://github.com/tanviet12/vbsec) | Integration | MIT |
| [nano-analyzer](https://github.com/weareaisle/nano-analyzer) | Tool or CLI | Apache-2.0 |
| [OpenLore](https://github.com/clay-good/OpenLore) | Tool or CLI | MIT |
| [GenAI Code Review](https://github.com/cirolini/genai-code-review) | Tool or CLI | MIT |
| [mcpsnoop](https://github.com/kerlenton/mcpsnoop) | Tool or CLI | MIT |
| [DeltaBox Lite](https://github.com/delta-box/deltabox-lite) | Tool or CLI | Apache-2.0 |
| [RedAI](https://github.com/kpolley/redai) | Tool or CLI | MIT |
| [Threat Modeling Skill](https://github.com/fr33d3m0n/threat-modeling) | Integration | BSD-3-Clause |
| [Apex](https://github.com/pensarai/apex) | Tool or CLI | Apache-2.0 |
| [Deadend CLI](https://github.com/straylabs-ai/deadend-cli) | Tool or CLI | AGPL-3.0 |
| [Sage](https://github.com/gendigitalinc/sage) | Integration | Apache-2.0 |
| [OpenKruise Agents](https://github.com/openkruise/agents) | Service or environment | Apache-2.0 |
| [摸鱼 (Moyu)](https://github.com/uucz/moyu) | Integration | MIT |
| [Guardrails for Pi (pi-guardrails)](https://github.com/aliou/pi-guardrails) | Integration | Not specified |
| [Nagini](https://github.com/viperproject/nagini) | Tool or CLI | MPL-2.0 |
| [Containarium](https://github.com/FootprintAI/Containarium) | Service or environment | Apache-2.0 |
| [Greywall](https://github.com/GreyhavenHQ/greywall) | Tool or CLI | Apache-2.0 |
| [AgentLint](https://github.com/mauhpr/agentlint) | Integration | MIT |
| [Agent Control Standard (ACS)](https://github.com/GenAI-Security-Project/agent-control-standard) | Framework | Apache-2.0 |
| [Habit Hooks](https://github.com/habit-hooks/habit-hooks) | Integration | MIT |
| [mythos-router](https://github.com/thewaltero/mythos-router) | Tool or CLI | MIT |
| [CodexQA](https://github.com/openqa-cn/codexqa) | Integration | Apache-2.0 |
| [Brig](https://github.com/brig-sh/brig) | Tool or CLI | Apache-2.0 |
| [Runtm](https://github.com/runtm-ai/runtm) | Service or environment | Not specified |
| [Nova Proximity](https://github.com/Nova-Hunting/nova-proximity) | Tool or CLI | GPL-3.0 |
| [Capsule Runtime](https://github.com/capsulerun/runtime) | Service or environment | Apache-2.0 |
| [mutahunter](https://github.com/codeintegrity-ai/mutahunter) | Tool or CLI | AGPL-3.0 |
| [RepoLens](https://github.com/TheMorpheus407/RepoLens) | Tool or CLI | Apache-2.0 |
| [LLM verified with Monte Carlo Tree Search](https://github.com/namin/llm-verified-with-monte-carlo-tree-search) | Tool or CLI | MIT |
| [llm-sast-scanner](https://github.com/SunWeb3Sec/llm-sast-scanner) | Integration | Not specified |
| [OpenGuardrail (Alibaba)](https://github.com/alibaba/open-guardrail) | Framework | Apache-2.0 |
| [go-mutesting](https://github.com/avito-tech/go-mutesting) | Tool or CLI | MIT |
| [ooze](https://github.com/gtramontina/ooze) | Library or SDK | MIT |
| [CsCheck](https://github.com/AnthonyLloyd/CsCheck) | Library or SDK | Apache-2.0 |
| [scalaprops](https://github.com/scalaprops/scalaprops) | Library or SDK | MIT |
| [LemmaScript](https://github.com/midspiral/LemmaScript) | Tool or CLI | MIT |
| [bhatti](https://github.com/sahil-shubham/bhatti) | Service or environment | Apache-2.0 |
| [BlacksmithAI](https://github.com/yohannesgk/blacksmith) | Framework | AGPL-3.0 |
| [Zurp](https://github.com/facebookincubator/Zurp) | Tool or CLI | MIT |
| [Probity](https://github.com/nizos/probity) | Integration | MIT |
| [yoloAI](https://github.com/kstenerud/yoloai) | Tool or CLI | MIT |
| [dsh-auto-review](https://github.com/PerryLink/dsh-auto-review) | Integration | Apache-2.0 |
| [Gemini AI Code Reviewer](https://github.com/truongnh1992/gemini-ai-code-reviewer) | Tool or CLI | MIT |
| [NVIDIA AI Blueprint: Vulnerability Analysis for Container Security](https://github.com/NVIDIA-AI-Blueprints/vulnerability-analysis) | Application or platform | Apache-2.0 |
| [agent-workspace-linux](https://github.com/agent-sh/agent-workspace-linux) | Service or environment | MIT |
| [VulnBot](https://github.com/KHenryAegis/VulnBot) | Framework | MIT |
| [pbt](https://github.com/ohbarye/pbt) | Library or SDK | MIT |
| [Minimal](https://github.com/gominimal/minimal) | Tool or CLI | Apache-2.0 |
| [gradle-pitest-plugin](https://github.com/szpak/gradle-pitest-plugin) | Integration | Not specified |
| [NoCompiler](https://github.com/nocompiler-dev/NoCompiler) | Framework | Apache-2.0 |
| [Vercel Sandbox](https://github.com/vercel/sandbox) | Service or environment | Apache-2.0 |
| [OSS-CRS](https://github.com/ossf/oss-crs) | Service or environment | MIT |
| [SecOpsAgentKit](https://github.com/AgentSecOps/SecOpsAgentKit) | Integration | Not specified |
| [sloppy](https://github.com/Heyosseus/sloppy) | Tool or CLI | MIT |
| [Doberman](https://github.com/DobermanCore/Doberman-Core) | Framework | Apache-2.0 |
| [inspect (Ataraxy Labs)](https://github.com/Ataraxy-Labs/inspect) | Tool or CLI | Not specified |
| [smell-check](https://github.com/Zhen-Bo/smell-check) | Integration | MIT |
| [agent-sandbox.nix](https://github.com/archie-judd/agent-sandbox.nix) | Tool or CLI | MIT |
| [FuzzingBrain (afc-crs-all-you-need-is-a-fuzzing-brain)](https://github.com/fuzzingbrain/afc-crs-all-you-need-is-a-fuzzing-brain) | Service or environment | Apache-2.0 |
| [Heimdall Agent](https://github.com/QiantangCredit/heimdall-agent) | Framework | MIT |
| [Prempti](https://github.com/falcosecurity/prempti) | Tool or CLI | Apache-2.0 |
| [Kontext](https://github.com/kontext-security/kontext) | Tool or CLI | MIT |
| [node9](https://github.com/node9-ai/node9-proxy) | Tool or CLI | Apache-2.0 |
| [Kimina Lean Server](https://github.com/project-numina/kimina-lean-server) | Service or environment | MIT |
| [MCPScan (antgroup)](https://github.com/antgroup/MCPScan) | Tool or CLI | Apache-2.0 |
| [Procoder](https://github.com/azrtydxb/procoder) | Tool or CLI | Apache-2.0 |
| [review-forge](https://github.com/vikingmute/review-forge) | Integration | Not specified |
| [Repo Forensics](https://github.com/alexgreensh/repo-forensics) | Tool or CLI | Not specified |
| [Stryker4s](https://github.com/stryker-mutator/stryker4s) | Tool or CLI | Apache-2.0 |
| [agent-sandbox (mattolson)](https://github.com/mattolson/agent-sandbox) | Tool or CLI | MIT |
| [Gambit](https://github.com/Certora/gambit) | Tool or CLI | MIT |
| [Violin](https://github.com/Strategic-Automation/violin) | Integration | MIT |
| [VibePod CLI](https://github.com/VibePod/vibepod-cli) | Tool or CLI | MIT |
| [depx](https://github.com/projectdiscovery/depx) | Tool or CLI | MIT |
| [pi-warden](https://github.com/DevMortimer/pi-warden) | Integration | MIT |
| [Fable Harness](https://github.com/Miguok/fable-harness) | Integration | MIT |
| [agent-vm](https://github.com/sylvinus/agent-vm) | Tool or CLI | MIT |
| [ClodPod](https://github.com/webcoyote/clodpod) | Tool or CLI | Apache-2.0 |
| [Capsem](https://github.com/google/capsem) | Tool or CLI | Apache-2.0 |
| [OrcaCode Review](https://github.com/Continuum-AI-Corp/Orca-Code-Review) | Tool or CLI | MIT |
| [SEC-AF](https://github.com/Agent-Field/sec-af) | Tool or CLI | Apache-2.0 |
| [MCP Shell Server](https://github.com/tumf/mcp-shell-server) | Integration | MIT |
| [codebadger](https://github.com/qcri/codebadger) | Integration | GPL-3.0 |
| [farol](https://github.com/winnin/farol) | Tool or CLI | MIT |
| [injection-guard](https://github.com/Zazel-pixel/injection-guard) | Integration | MIT |
| [Presubmit AI Reviewer](https://github.com/presubmit/ai-reviewer) | Tool or CLI | MIT |
| [supercov](https://github.com/supercorp-ai/supercov) | Tool or CLI | MIT |
| [Hazmat](https://github.com/dredozubov/hazmat) | Tool or CLI | MIT |
| [vibe-check](https://github.com/benavlabs/vibe-check) | Integration | MIT |
| [NYU CTF Automation Framework (D-CIPHER)](https://github.com/NYU-LLM-CTF/nyuctf_agents) | Framework | MIT |
| [Looks Good to AI](https://github.com/laulauraluo/looks-good-to-ai) | Integration | MIT |
| [AI-OPS](https://github.com/antoninoLorenzo/AI-OPS) | Tool or CLI | MIT |
| [gap-trap](https://github.com/pliablepixels/gap-trap) | Integration | MIT |
| [Magpie](https://github.com/liliu-z/magpie) | Tool or CLI | Not specified |
| [ChatUniTest](https://github.com/ZJU-ACES-ISE/ChatUniTest) | Framework | Not specified |
| [cross-review](https://github.com/lploc94/cross-review) | Integration | MIT |
| [pi-permission-system](https://github.com/MasuRii/pi-permission-system) | Integration | MIT |
| [LeanDojo-v2](https://github.com/lean-dojo/LeanDojo-v2) | Framework | MIT |
| [universalmutator](https://github.com/agroce/universalmutator) | Tool or CLI | Not specified |
| [Vibemon](https://github.com/stencil-hq/vibemon) | Service or environment | MIT |
| [Andon](https://github.com/PrimeFoldTools/Andon) | Integration | MIT |
| [LiveReview](https://github.com/HexmosTech/LiveReview) | Application or platform | Not specified |
| [dotnet-slopwatch](https://github.com/Aaronontheweb/dotnet-slopwatch) | Tool or CLI | Apache-2.0 |
| [RedFlag](https://github.com/Addepar/RedFlag) | Tool or CLI | MIT |
| [jev-guard](https://github.com/leepokai/jev-guard) | Integration | MIT |
| [pocsmith](https://github.com/originsec/pocsmith) | Framework | Apache-2.0 |
| [cplt](https://github.com/navikt/cplt) | Tool or CLI | MIT |
| [OMK](https://github.com/dmae97/omk) | Tool or CLI | MIT |
| [virtx](https://github.com/brekkylab/virtx) | Service or environment | Apache-2.0 |
| [Shai-Hulud 2.0 Detector](https://github.com/alokemajumder/Shai-Hulud-2.0-Detector) | Tool or CLI | MIT |
| [Verus Proof Synthesis](https://github.com/microsoft/verus-proof-synthesis) | Framework | MIT |
| [Jev-Code-Reviewer](https://github.com/egma-ai/jev-code-reviewer) | Integration | MIT |
| [ai-surface](https://github.com/apisec-inc/AI-Surface) | Tool or CLI | MIT |
| [Frame](https://github.com/lambdasec/frame) | Tool or CLI | Apache-2.0 |
| [osm](https://github.com/Limbo0x01/osm) | Tool or CLI | MIT |
| [UnitTestBot](https://github.com/UnitTestBot/UTBotJava) | Tool or CLI | Apache-2.0 |
| [Proval](https://github.com/seoes/proval) | Application or platform | AGPL-3.0 |
| [SkillWard](https://github.com/Fangcun-AI/SkillWard) | Tool or CLI | Not specified |
| [OpenFirma](https://github.com/Firma-AI/openfirma) | Tool or CLI | GPL-3.0 |
| [Divar AI Contest](https://github.com/erfnzdeh/Divar-AI-Contest) | Tool or CLI | Not specified |
| [Software Factory (AgentRail)](https://github.com/agentrail-co/software-factory) | Tool or CLI | Apache-2.0 |
| [MAPTA](https://github.com/arthurgervais/mapta) | Framework | MIT |
| [OpenCodeReview (BridgLabs)](https://github.com/BridgLabs/opencodereview) | Application or platform | Not specified |
| [Revora](https://github.com/d-kavinraja/revora) | Application or platform | MIT |
| [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) | Integration | Apache-2.0 |
| [LeanInteract](https://github.com/augustepoiroux/LeanInteract) | Library or SDK | MIT |
| [Pullrun](https://github.com/pullrun/pullrun) | Service or environment | Apache-2.0 |
| [ReFlex](https://github.com/reflex-prover/reflex) | Tool or CLI | MIT |
| [Vigilo](https://github.com/certeu/vigilo) | Application or platform | EUPL-1.2 |
| [AI-SLOP Detector](https://github.com/flamehaven01/AI-SLOP-Detector) | Tool or CLI | MIT |
| [Foam](https://github.com/Moxxkidd/foam) | Tool or CLI | GPL-3.0 |
| [prtseek](https://github.com/Team-intN18-SoybeanSeclab/prtseek) | Application or platform | AGPL-3.0 |
| [Canny](https://github.com/qkal/Canny) | Integration | MIT |
| [Ephemeral Sandbox](https://github.com/Ephemeral-AI-Lab/ephemeral-sandbox) | Service or environment | MIT |
| [Clampdown](https://github.com/89luca89/clampdown) | Tool or CLI | Not specified |
| [codra](https://github.com/devarshishimpi/codra) | Application or platform | AGPL-3.0 |
| [RigLock](https://github.com/Wilson1030/riglock) | Tool or CLI | MIT |
| [CoqPilot](https://github.com/JetBrains-Research/coqpilot) | Integration | LGPL-2.1 |
| [Vibeship Scanner](https://github.com/vibeforge1111/vibeship-scanner) | Tool or CLI | Apache-2.0 |
| [Descartes](https://github.com/STAMP-project/pitest-descartes) | Tool or CLI | LGPL-3.0 |
| [agent-security-scanner-mcp](https://github.com/sinewaveai/agent-security-scanner-mcp) | Tool or CLI | MIT |
| [anclav](https://github.com/anclav-dev/anclav) | Tool or CLI | AGPL-3.0 |
| [safeAI](https://github.com/DanielSYN/SAFEAI) | Tool or CLI | MIT |
| [SkillHawk](https://github.com/Berserk-hub150/skillhawk) | Tool or CLI | MIT |
| [ActPlane](https://github.com/eunomia-bpf/ActPlane) | Tool or CLI | MIT |
| [CreateOS Sandbox](https://github.com/NodeOps-app/createos-sandbox) | Service or environment | Apache-2.0 |
| [code-humanizer](https://github.com/LeonardNJU/code-humanizer) | Integration | MIT |
| [Lasm](https://github.com/Millillion/lasm) | Tool or CLI | MIT |
| [Octopus](https://github.com/octopusreview/octopus) | Application or platform | Not specified |
| [CoverUp](https://github.com/plasma-umass/coverup) | Tool or CLI | Apache-2.0 |
| [BpfJailer](https://github.com/facebookincubator/bpfjailer) | Tool or CLI | MIT |
| [MCP Observatory](https://github.com/clearframes/mcp-observatory) | Tool or CLI | MIT |
| [agentic-pbt](https://github.com/mmaaz-git/agentic-pbt) | Tool or CLI | Not specified |
| [oss-pr-reviewer](https://github.com/vuphongle/oss-pr-reviewer) | Tool or CLI | MIT |
| [LeanHammer](https://github.com/JOSHCLUNE/LeanHammer) | Integration | Apache-2.0 |
| [Code Hawk](https://github.com/bts-io/codehawk) | Tool or CLI | GPL-3.0 |
| [first-pass](https://github.com/joetawil7/first-pass) | Integration | MIT |
| [landstrip](https://github.com/landstrip/landstrip) | Tool or CLI | Not specified |
| [declaude](https://github.com/tornikeo/declaude) | Integration | MIT |
| [Salesforce Code Review Agent](https://github.com/rediga/Salesforce-Code-Review-Agent) | Integration | MIT |
| [Ramparts](https://github.com/highflame-ai/ramparts) | Tool or CLI | Apache-2.0 |
| [Antares](https://github.com/enowdev/antares) | Tool or CLI | Apache-2.0 |
| [agents-sandbox (inoio)](https://github.com/inoio/agents-sandbox) | Tool or CLI | GPL-3.0 |
| [co:op](https://github.com/AndrewDryga/coop) | Tool or CLI | MIT |
| [FirmAgent](https://github.com/vul337/FirmAgent) | Tool or CLI | Not specified |
| [vibe-audit](https://github.com/Barrierpacut/vibe-audit) | Tool or CLI | MIT |
| [CubePod](https://github.com/cubeplexai/cubepod) | Service or environment | Apache-2.0 |
| [Juror](https://github.com/Juror-AI/juror) | Tool or CLI | MIT |
| [57blocks Security (ai-security-audit)](https://github.com/57blocks/ai-security-audit) | Integration | Apache-2.0 |
| [code-review-skills](https://github.com/akkie76/code-review-skills) | Integration | MIT |
| [skm](https://github.com/Zazel-pixel/skm) | Tool or CLI | MIT |
| [SlopSquatShield](https://github.com/agivanttechnologies/SlopSquatShield) | Tool or CLI | Apache-2.0 |
| [TestSpark](https://github.com/JetBrains-Research/TestSpark) | Integration | MIT |
| [VulnHawk](https://github.com/momenbasel/vulnhawk) | Tool or CLI | Not specified |
| [ruoyi-scan](https://github.com/xiabai2008/ruoyi-scan) | Tool or CLI | MIT |
| [Syd](https://github.com/Sydsec/syd) | Tool or CLI | MIT |
| [vibe-shield](https://github.com/avivgerz-hue/vibe-shield) | Tool or CLI | MIT |
| [slb (Simultaneous Launch Button)](https://github.com/Dicklesworthstone/slb) | Tool or CLI | Not specified |
| [Brood Box](https://github.com/stacklok/brood-box) | Tool or CLI | Apache-2.0 |
| [COPRA](https://github.com/trishullab/copra) | Tool or CLI | Not specified |
| [OpenCode Gitea Review (opencode-review-gitea)](https://github.com/ccsert/opencode-review-gitea) | Tool or CLI | MIT |
| [gomu](https://github.com/sivchari/gomu) | Tool or CLI | MIT |
| [Robin](https://github.com/antongulin/robin) | Tool or CLI | MIT |
| [MCPGuard-Dynamic](https://github.com/meta/mcpguard-dynamic) | Framework | MIT |
| [reviewd](https://github.com/simion/reviewd) | Tool or CLI | MIT |
| [AiCodeAudit](https://github.com/xy200303/AiCodeAudit) | Tool or CLI | Not specified |
| [Argo](https://github.com/gigioneggiando/argo) | Tool or CLI | Apache-2.0 |
| [ChatUniTest Maven Plugin](https://github.com/ZJU-ACES-ISE/chatunitest-maven-plugin) | Integration | MIT |
| [Cleanroom](https://github.com/buildkite/cleanroom) | Tool or CLI | MIT |
| [Perseus Security Skills](https://github.com/kaivyy/perseus) | Integration | MIT |
| [CodeScan](https://github.com/Ernket/CodeScan) | Application or platform | Not specified |
| [impact-gate](https://github.com/officefloor/ImpactGate) | Tool or CLI | Apache-2.0 |
| [Trustabl Probe](https://github.com/trustabl/agent-network-access-probe) | Tool or CLI | Apache-2.0 |
| [FixMySlop](https://github.com/MrSpideyNihal/FixMySlop) | Tool or CLI | MIT |
| [membrane](https://github.com/noperator/membrane) | Tool or CLI | Not specified |
| [lemmafit](https://github.com/midspiral/lemmafit) | Integration | MIT |
| [SyzGPT](https://github.com/QGrain/SyzGPT) | Tool or CLI | Apache-2.0 |
| [PromeFuzz](https://github.com/pvz122/PromeFuzz) | Tool or CLI | MIT |
| [MuTAP](https://github.com/ExpertiseModel/MuTAP) | Tool or CLI | Not specified |
| [Nitpick](https://github.com/NitpickCode/Nitpick) | Tool or CLI | MIT |
| [SkillGuardrail](https://github.com/T-Zevin/SkillGuardrail) | Tool or CLI | Apache-2.0 |
| [vibecop](https://github.com/bhvbhushan/vibecop) | Tool or CLI | MIT |
| [Clyro](https://github.com/getclyro/clyro) | Framework | Apache-2.0 |
| [CoqPyt](https://github.com/sr-lab/coqpyt) | Library or SDK | MIT |
| [lessloc](https://github.com/starswallow/lessloc) | Integration | Apache-2.0 |
| [rocq-mcp](https://github.com/LLM4Rocq/rocq-mcp) | Integration | Apache-2.0 |
| [MergeJudge (mergejudge-runner)](https://github.com/gauravsharmaGG/mergejudge-runner) | Tool or CLI | MIT |
| [SmartBench](https://github.com/xianyu-sheng/SmartBench) | Tool or CLI | MIT |
| [unsorry](https://github.com/agenticsnz/unsorry) | Service or environment | Apache-2.0 |
| [SpecForge](https://github.com/leaderiop/SpecForge) | Tool or CLI | Apache-2.0 |
| [krunai](https://github.com/slp/krunai) | Tool or CLI | Apache-2.0 |
| [paranoid](https://github.com/kulchankas/paranoid) | Integration | MIT |
| [Aurite Agent Verifier](https://github.com/Aurite-ai/agent-verifier) | Integration | MIT |
| [Beet](https://github.com/isa-group/Beet) | Tool or CLI | GPL-3.0 |
| [Claude Code Review Skill (anthroos)](https://github.com/anthroos/claude-code-review-skill) | Integration | MIT |
| [hardfence](https://github.com/mikaozhao-dot/hardfence) | Tool or CLI | MIT |
| [isitsecure](https://github.com/jaurakunal/isitsecure) | Tool or CLI | Apache-2.0 |
| [jev-harness](https://github.com/TypeSafeAI/jev-harness) | Framework | MIT |
| [slop (agent-slop-lint)](https://github.com/JordanGunn/agent-slop-lint) | Tool or CLI | Apache-2.0 |
| [VibeBreaker](https://github.com/digitaldonusum/vibebreaker) | Tool or CLI | MIT |
| [xcmutate](https://github.com/RyoHirota68/xcmutate) | Tool or CLI | MIT |
| [ChatUniTest Core](https://github.com/ZJU-ACES-ISE/chatunitest-core) | Framework | MIT |
| [CRAKEN](https://github.com/NYU-LLM-CTF/nyuctf_agents_craken) | Framework | Not specified |
| [Enkrypt AI Skill Sentinel](https://github.com/enkryptai/skill-sentinel) | Tool or CLI | Apache-2.0 |
| [VulnHunter-White](https://github.com/1diot9/VulnHunter-White) | Application or platform | Apache-2.0 |
| [Claudversarial](https://github.com/grantoverton/claudversarial) | Integration | MIT |
| [CovRL-Fuzz](https://github.com/seclab-yonsei/CovRL-Fuzz) | Tool or CLI | Apache-2.0 |
| [mutflow](https://github.com/anschnapp/mutflow) | Tool or CLI | Apache-2.0 |
| [Open Code Review (raye-deng)](https://github.com/raye-deng/open-code-review) | Tool or CLI | Not specified |
| [SkillFortify](https://github.com/qualixar/skillfortify) | Tool or CLI | Not specified |
| [Toradocu](https://github.com/albertogoffi/toradocu) | Tool or CLI | Not specified |
| [Verus-TLA](https://github.com/anvil-verifier/verus-tla) | Library or SDK | MIT |
| [deepseek-harness-pr-review](https://github.com/nexpeakcore/deepseek-harness-pr-review) | Application or platform | MIT |
| [korsai](https://github.com/PfauLabs/korsai) | Tool or CLI | MIT |
| [Vibe Hacking](https://github.com/tldrsec/vibe_hacking) | Integration | Apache-2.0 |
| [deepSURF](https://github.com/purseclab/deepSURF) | Tool or CLI | BSD-2-Clause |
| [Owlet Lens](https://github.com/openwt-vn/owlet-lens) | Tool or CLI | Apache-2.0 |
| [Archon Horizon](https://github.com/frenzymath/Archon-Horizon) | Service or environment | Apache-2.0 |
| [RevEngine](https://github.com/laude-institute/rev-engine) | Tool or CLI | Apache-2.0 |
| [AlphaVerus](https://github.com/cmu-l3/alphaverus) | Tool or CLI | Not specified |
| [claimcheck](https://github.com/metareflection/claimcheck) | Tool or CLI | MIT |
| [Seclab Taskflows Fuzzing](https://github.com/GitHubSecurityLab/seclab-taskflows-fuzzing) | Framework | MIT |
| [Submilli Runtime](https://github.com/submilli/submilli-runtime) | Service or environment | Apache-2.0 |
| [ThinkReview](https://github.com/Thinkode/thinkreview-browser-extension) | Integration | AGPL-3.0 |
| [KVerus](https://github.com/asterinas/KVerus) | Integration | MIT |
| [Vigil](https://github.com/VigilOSS/Vigil) | Framework | Apache-2.0 |
| [LeanMarathon](https://github.com/YuanheZ/LeanMarathon) | Framework | Apache-2.0 |
| [tsuka](https://github.com/PfauLabs/tsuka) | Tool or CLI | MIT |
| [SafeAI](https://github.com/IkarusAILabs/SafeAI) | Tool or CLI | Apache-2.0 |
| [sloppy-joe](https://github.com/brennhill/sloppy-joe) | Tool or CLI | Apache-2.0 |
| [We Have a Package for You! (PackageHallucination)](https://github.com/Spracks/PackageHallucination) | Tool or CLI | Not specified |
| [agentcage](https://github.com/agentcage/agentcage) | Tool or CLI | MIT |
| [e2e-skills](https://github.com/voidmatcha/e2e-skills) | Tool or CLI | Apache-2.0 |
| [LaM4Inv](https://github.com/SoftWiser-group/LaM4Inv) | Tool or CLI | Not specified |
| [mutation-testing-elements](https://github.com/stryker-mutator/mutation-testing-elements) | Library or SDK | Apache-2.0 |
| [RepoPilot](https://github.com/MykytaStel/repopilot) | Tool or CLI | Apache-2.0 |
| [Rust Doctor](https://github.com/arthjean/rust-doctor) | Tool or CLI | Apache-2.0 |
| [Tego](https://github.com/Attention-Span-AI/Tego) | Tool or CLI | AGPL-3.0 |
| [plimsoll](https://github.com/plimsollmark/plimsoll) | Service or environment | Apache-2.0 |
| [LegoFuzz](https://github.com/cuhk-s3/LegoFuzz) | Tool or CLI | Apache-2.0 |
| [mantrap](https://github.com/arynull/mantrap) | Tool or CLI | MIT |
| [Mudroom](https://github.com/Kernel-Hunter/mudroom) | Tool or CLI | MIT |
| [vibeguard](https://github.com/lindenthomaslin/vibeguard) | Tool or CLI | MIT |
| [CTF-RE-TOOL](https://github.com/ip2867/ctf-re-tool) | Application or platform | MIT |
| [LLAMAFUZZ](https://github.com/SecurityLab-UCD/LLAMAFUZZ) | Tool or CLI | Not specified |
| [dafny-annotator](https://github.com/metareflection/dafny-annotator) | Tool or CLI | MIT |
| [HexGraph](https://github.com/branover/hexgraph) | Application or platform | AGPL-3.0 |
| [OWASP AppSec Agent](https://github.com/OWASP/appsec-agent) | Tool or CLI | Apache-2.0 |
| [Ask LLM](https://github.com/Lykhoyda/ask-llm) | Integration | MIT |
| [avouch](https://github.com/varpsilon/avouch) | Tool or CLI | MIT |
| [CodeAgent](https://github.com/Code4Agent/codeagent) | Application or platform | Not specified |
| [AI Guard (eslint-plugin-ai-guard)](https://github.com/ai-guard-dev/eslint-plugin-ai-guard) | Tool or CLI | MIT |
| [Nomos](https://github.com/safe-agentic-world/nomos) | Integration | Apache-2.0 |
| [Lemur](https://github.com/ai-ar-research/Lemur-program-verification) | Tool or CLI | Not specified |
| [tiny](https://github.com/tiny-systems/tiny) | Service or environment | MIT |
| [Dafny Sketcher](https://github.com/namin/dafny-sketcher) | Tool or CLI | MIT |
| [Fiora](https://github.com/Ryze-T/fiora) | Tool or CLI | Apache-2.0 |
| [LLMorpheus](https://github.com/neu-se/llmorpheus) | Tool or CLI | MIT |
| [OpenDsec](https://github.com/Kernflux/opendsec) | Service or environment | AGPL-3.0 |
| [CPEX](https://github.com/IBM/cpex) | Framework | Apache-2.0 |
| [TDAD](https://github.com/pepealonso95/TDAD) | Tool or CLI | Not specified |
| [boxfork](https://github.com/mvplab-ai/boxfork) | Service or environment | Apache-2.0 |
| [Polygraph](https://github.com/cognitive-fab/polygraph) | Integration | Apache-2.0 |
| [ELFuzz](https://github.com/OSUSecLab/elfuzz) | Tool or CLI | MIT |
| [Phaedra](https://github.com/zaydmulani09/phaedra) | Tool or CLI | MIT |
| [tdd-guardian](https://github.com/xiaolai/tdd-guardian-for-claude) | Integration | ISC |
| [NeuralInvariantRanker](https://github.com/microsoft/NeuralInvariantRanker) | Tool or CLI | MIT |
| [DeployProof](https://github.com/SVSPraveen/deployproof) | Tool or CLI | MIT |
| [EvoFuzz](https://github.com/TheDarkLightX/EvoFuzz) | Tool or CLI | MIT |
| [Quokka](https://github.com/Anjiang-Wei/Quokka) | Tool or CLI | Not specified |
| [CTX-Audit](https://github.com/BlkSword/CTX-Audit) | Integration | Apache-2.0 |
| [Deductive Vericoding](https://github.com/Beneficial-AI-Foundation/deductive-vericoding) | Library or SDK | Not specified |
| [KTester](https://github.com/SYSUSELab/KTester) | Tool or CLI | Not specified |
| [slopcheck](https://github.com/mattschaller/slopcheck) | Tool or CLI | MIT |
| [skillgate](https://github.com/renezander030/skillgate) | Tool or CLI | MIT |
| [TDD MCP](https://github.com/ChrisLucian-HunterIndustries/TDD-MCP) | Integration | Not specified |
| [Atlantis-Java](https://github.com/Team-Atlanta/atlantis-java) | Service or environment | GPL-2.0 |
| [leanscreen](https://github.com/ibrahimmian36/leanscreen) | Tool or CLI | Not specified |
| [Mutate.lean](https://github.com/jubnzv/Mutate.lean) | Tool or CLI | Not specified |
| [CASCADE](https://github.com/TobiasKiecker/CASCADE) | Tool or CLI | MIT |
| [CoverUp Replication Package (coverup-eval)](https://github.com/plasma-umass/coverup-eval) | Tool or CLI | Apache-2.0 |
| [dawnr](https://github.com/trestoncuzzort/dawnr) | Tool or CLI | MIT |
| [acsl-skills](https://github.com/evdenis/acsl-skills) | Integration | MIT |
| [SIwithin](https://github.com/metahumansworld/SIwithin) | Tool or CLI | Apache-2.0 |
| [tdd-mod](https://github.com/koslowskyj/tdd-mod) | Integration | MIT |
| [veripp](https://github.com/gfabbretti8/veripp) | Tool or CLI | Apache-2.0 |
| [cargo-verus-mutants](https://github.com/uw-syfi/verus-mutants) | Tool or CLI | Apache-2.0 |
| [TartarOS](https://github.com/carlostapiacl/tartaros) | Tool or CLI | Apache-2.0 |
| [autospec](https://github.com/murzua7/autospec) | Tool or CLI | Apache-2.0 |
| [rein](https://github.com/TomHennen/rein) | Tool or CLI | Apache-2.0 |
| [WinBelt](https://github.com/LexianLix/WinBelt) | Tool or CLI | MIT |
| [AEGIS Orchestrator](https://github.com/100monkeys-ai/aegis-orchestrator) | Service or environment | AGPL-3.0 |
| [agda-mcp](https://github.com/peterthiemann/agda-mcp) | Integration | MIT |
| [ai-code-review (hemanth1999k)](https://github.com/hemanth1999k/ai-code-review) | Tool or CLI | MIT |
| [closedbox](https://github.com/nukoe-labs/closedbox) | Tool or CLI | MIT |
| [external-feedback-coding-agents](https://github.com/CodeAssureLabs/external-feedback-coding-agents) | Tool or CLI | MIT |
| [rocq-live](https://github.com/kylezh/rocq-live) | Tool or CLI | MIT |
| [sva-agent](https://github.com/byteB8/sva-agent) | Tool or CLI | Not specified |

### Release care

Deciding whether a version can ship: version-level system testing, release evidence, upgrade and compatibility checks, release drills. Feature-level tests belong to Feature care; what happens after deployment belongs to Runtime care.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [ChaosBlade](https://github.com/chaosblade-io/chaosblade) | Tool or CLI | Apache-2.0 |
| [Chainloop](https://github.com/chainloop-dev/chainloop) | Service or environment | Apache-2.0 |
| [PackRehearsal](https://github.com/liyuqin606-del/packrehearsal) | Tool or CLI | Apache-2.0 |
| [Frontend Promotion Guard](https://github.com/Reality-JH/frontend-promotion-guard) | Tool or CLI | MIT |
| [Walden](https://github.com/andrearaponi/walden) | Tool or CLI | Apache-2.0 |
| [ChaosEater](https://github.com/ntt-dkiku/chaos-eater) | Tool or CLI | Not specified |

### Runtime care

Care that continues after deployment and closes the loop: canary and rollout verification, runtime monitoring and verification, root-cause analysis and escape attribution, turning production issues back into test cases, and auditing agent trajectories. General operations platforms do not count.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [OpenSRE](https://github.com/Tracer-Cloud/opensre) | Tool or CLI | Apache-2.0 |
| [k8sgpt](https://github.com/k8sgpt-ai/k8sgpt) | Tool or CLI | Apache-2.0 |
| [Coroot](https://github.com/coroot/coroot) | Application or platform | Apache-2.0 |
| [Open Multi-Agent (OMA)](https://github.com/open-multi-agent/open-multi-agent) | Framework | MIT |
| [HolmesGPT](https://github.com/HolmesGPT/holmesgpt) | Application or platform | Apache-2.0 |
| [Shepherd](https://github.com/shepherd-agents/shepherd) | Service or environment | MIT |
| [Ongrid](https://github.com/ongridio/ongrid) | Application or platform | AGPL-3.0 |
| [OrcaReplay](https://github.com/Continuum-AI-Corp/OrcaReplay) | Tool or CLI | Apache-2.0 |
| [Bernstein](https://github.com/sipyourdrink-ltd/bernstein) | Framework | Apache-2.0 |
| [AIOpsLab](https://github.com/microsoft/AIOpsLab) | Framework | MIT |
| [AutoFA](https://github.com/NVIDIA/AutoFA) | Tool or CLI | Not specified |
| [Versus Incident](https://github.com/VersusControl/versus-incident) | Application or platform | MIT |
| [AgentSight](https://github.com/eunomia-bpf/agentsight) | Tool or CLI | MIT |
| [agentacct](https://github.com/mikehasa/agentacct) | Tool or CLI | MIT |
| [CISRE](https://github.com/William-Lu-stack/Flawless) | Application or platform | Not specified |
| [Chainloop](https://github.com/chainloop-dev/chainloop) | Service or environment | Apache-2.0 |
| [Nudgebee](https://github.com/nudgebee/nudgebee) | Application or platform | Not specified |
| [Aurora](https://github.com/Arvo-AI/aurora) | Application or platform | Apache-2.0 |
| [AURA](https://github.com/mezmo/aura) | Framework | Apache-2.0 |
| [agent-eval-loop (RELAI)](https://github.com/relai-ai/agent-eval-loop) | Integration | Apache-2.0 |
| [AgentCase Lab](https://github.com/TngSHoO/agentcase-lab) | Application or platform | MIT |
| [mcpsnoop](https://github.com/kerlenton/mcpsnoop) | Tool or CLI | MIT |
| [tapes](https://github.com/papercomputeco/tapes) | Service or environment | Apache-2.0 |
| [agent-trace](https://github.com/Siddhant-K-code/agent-trace) | Tool or CLI | MIT |
| [mythos-router](https://github.com/thewaltero/mythos-router) | Tool or CLI | MIT |
| [LoongSuite Pilot](https://github.com/alibaba/loongsuite-pilot) | Service or environment | Apache-2.0 |
| [brain0](https://github.com/Brain0-ai/brain0) | Tool or CLI | Apache-2.0 |
| [rashomon](https://github.com/altrace-ai/rashomon) | Tool or CLI | Apache-2.0 |
| [AgentInspect](https://github.com/rajudandigam/agent-inspect) | Tool or CLI | MIT |
| [Opsy](https://github.com/datolabs-io/opsy) | Tool or CLI | Apache-2.0 |
| [TraceLab](https://github.com/uw-syfi/TraceLab) | Tool or CLI | Apache-2.0 |
| [Tools for AWS Ops Agent](https://github.com/aws/tools-for-devops-agent) | Integration | Apache-2.0 |
| [agenttrace](https://github.com/luoyuctl/agenttrace) | Tool or CLI | MIT |
| [AgenTracer](https://github.com/bingreeky/AgenTracer) | Tool or CLI | Not specified |
| [rocketplaneIO](https://github.com/olemeyer/rocketplaneIO) | Application or platform | Apache-2.0 |
| [Akmatori](https://github.com/akmatori/akmatori) | Application or platform | Apache-2.0 |
| [AI Reliability Copilot](https://github.com/YanpengQi7/ai-reliability-copilot) | Tool or CLI | MIT |
| [KubeIntellect](https://github.com/MSKazemi/kubeintellect) | Framework | MIT |
| [Truthgate](https://github.com/Cygnux-Labs/Truthgate) | Tool or CLI | MIT |
| [RunLore](https://github.com/Smana/runlore) | Tool or CLI | Apache-2.0 |
| [VerifyMAS](https://github.com/mala-lab/VerifyMAS) | Framework | Not specified |
| [Unworldly](https://github.com/DilawarShafiq/unworldly) | Tool or CLI | MIT |

### Verification orchestration

Deciding what to verify, in what order, with which verifier, and how to rule: verification routing, cross-checking with heterogeneous verifiers, quality-gate pipelines, and studies of verifier reliability. Work on a single verification capability belongs to its own stage.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [Codex plugin for Claude Code (codex-plugin-cc)](https://github.com/openai/codex-plugin-cc) | Integration | Apache-2.0 |
| [code-review-graph](https://github.com/tirth8205/code-review-graph) | Tool or CLI | MIT |
| [Elephant Goldfish Model (EGM)](https://github.com/google/elephant-goldfish-model) | Integration | Apache-2.0 |
| [100x Engineer Skill](https://github.com/DeadInternetStudios/100x-engineer-skill) | Integration | MIT |
| [SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) | Framework | Apache-2.0 |
| [cc-sdd](https://github.com/gotalab/cc-sdd) | Framework | MIT |
| [LLM-as-a-Verifier](https://github.com/llm-as-a-verifier/llm-as-a-verifier) | Framework | MIT |
| [Aegis Method Pack](https://github.com/GanyuanRan/Aegis) | Integration | MIT |
| [Reverify](https://github.com/2akouwu/reverify) | Tool or CLI | MIT |
| [OrcaReplay](https://github.com/Continuum-AI-Corp/OrcaReplay) | Tool or CLI | Apache-2.0 |
| [AutoFA](https://github.com/NVIDIA/AutoFA) | Tool or CLI | Not specified |
| [Sno Agent Skills](https://github.com/sno-ai/agent-skills) | Integration | Apache-2.0 |
| [Old Coder skill](https://github.com/AmazingAng/old-coder) | Integration | MIT |
| [agentacct](https://github.com/mikehasa/agentacct) | Tool or CLI | MIT |
| [skillgrade](https://github.com/mgechev/skillgrade) | Tool or CLI | MIT |
| [Flow-Next](https://github.com/gmickel/flow-next) | Integration | MIT |
| [pilotfish](https://github.com/Nanako0129/pilotfish) | Integration | MIT |
| [SkillSpec](https://github.com/modiqo/skillspec) | Tool or CLI | Apache-2.0 |
| [Chainloop](https://github.com/chainloop-dev/chainloop) | Service or environment | Apache-2.0 |
| [adversarial-spec](https://github.com/zscole/adversarial-spec) | Integration | MIT |
| [Atlas (Project Harness)](https://github.com/sunwenzhe-git/atlas) | Tool or CLI | Apache-2.0 |
| [Spec Harness](https://github.com/MicTx/spec-harness) | Tool or CLI | Not specified |
| [agent-trace](https://github.com/Siddhant-K-code/agent-trace) | Tool or CLI | MIT |
| [CodexQA](https://github.com/openqa-cn/codexqa) | Integration | Apache-2.0 |
| [OpenGuardrail (Alibaba)](https://github.com/alibaba/open-guardrail) | Framework | Apache-2.0 |
| [Super Dev](https://github.com/shangyankeji/super-dev) | Framework | MIT |
| [rashomon](https://github.com/altrace-ai/rashomon) | Tool or CLI | Apache-2.0 |
| [OSS-CRS](https://github.com/ossf/oss-crs) | Service or environment | MIT |
| [Fable Harness](https://github.com/Miguok/fable-harness) | Integration | MIT |
| [k8s-llm-rca-bench](https://github.com/Raj-glitch-max/kubernetes-llm-incident-response-benchmark) | Tool or CLI | MIT |
| [sd0x-harness](https://github.com/sd0xdev/sd0x-harness) | Integration | MIT |
| [farol](https://github.com/winnin/farol) | Tool or CLI | MIT |
| [turbo-flow (rig-lite)](https://github.com/marcuspat/turbo-flow) | Tool or CLI | MIT |
| [cross-review](https://github.com/lploc94/cross-review) | Integration | MIT |
| [RedFlag](https://github.com/Addepar/RedFlag) | Tool or CLI | MIT |
| [Jev-Code-Reviewer](https://github.com/egma-ai/jev-code-reviewer) | Integration | MIT |
| [revmux](https://github.com/umputun/revmux) | Tool or CLI | MIT |
| [OpenCode++](https://github.com/whut09/opencode-plusplus) | Integration | MIT |
| [Roast](https://github.com/bluesky-social/roast) | Tool or CLI | Not specified |
| [PackRehearsal](https://github.com/liyuqin606-del/packrehearsal) | Tool or CLI | Apache-2.0 |
| [SpecHarness](https://github.com/lcxyalcx/SpecHarness) | Application or platform | MIT |
| [AI Reliability Copilot](https://github.com/YanpengQi7/ai-reliability-copilot) | Tool or CLI | MIT |
| [shiplog](https://github.com/devallibus/shiplog) | Integration | MIT |
| [MergeJudge (mergejudge-runner)](https://github.com/gauravsharmaGG/mergejudge-runner) | Tool or CLI | MIT |
| [Heavy3 Code Audit](https://github.com/heavy3-ai/code-audit) | Integration | MIT |
| [cleat](https://github.com/svetdev/cleat) | Tool or CLI | MIT |
| [Specflow](https://github.com/Hulupeep/Specflow) | Framework | MIT |
| [Ask LLM](https://github.com/Lykhoyda/ask-llm) | Integration | MIT |
| [Spec Growth Engine](https://github.com/grabow/spec-growth-engine) | Integration | Apache-2.0 |

### Benchmarks & evaluation

Benchmarks that measure the care capabilities themselves: for code reviewers, test generation, defect detection, vulnerability detection, formal proving and verifiers, plus coding benchmarks used as external exams. Leaderboards of general coding agents do not count.

| Project | Packaging | License |
| :--- | :--- | :--- |
| [agent-eval-loop (RELAI)](https://github.com/relai-ai/agent-eval-loop) | Integration | Apache-2.0 |
| [WebTestPilot](https://github.com/code-philia/WebTestPilot) | Tool or CLI | Other |
| [ClarifyCodeBench](https://github.com/fangz-cs/ClarifyCodeBench) | Tool or CLI | MIT |

<!-- END GENERATED CATALOG -->

## Finding the testing bots

A testing bot is an agent that writes, runs, or judges tests for what AI produced. The collection has no "bot" label — entries are labelled by what they do and where they sit on the map — so find them by combining two dimensions, or by search.

| You want… | Filter | Or search |
| :--- | :--- | :--- |
| Unit-test and test-oracle bots | Care stage **Code care** + verification depth **Dynamic** | `test generation`, `unit test`, `oracle` |
| End-to-end and GUI testing bots | Care stage **Feature care** + verification depth **Dynamic** | `end-to-end`, `E2E`, `GUI` |
| Fuzzing and penetration-testing bots | Care stage **Code care** + verification depth **Specialized** | `fuzz`, `pentest` |
| Root-cause and escape-analysis bots | Care stage **Runtime care** (it has no depth) | `root cause`, `RCA`, `SRE` |
| Review bots | Care stage **Code care** + verification depth **Semantic**; requirement and test-case review sit under **Requirements care** and **Feature care** | `review`, `code review` |
| Guardrails and sandbox agents | Care stage **Code care** + verification depth **Prevention** (grey-box) | `guardrail`, `sandbox` |
| The benchmarks that test the bots | Care stage **Benchmarks & evaluation**, among the papers | `benchmark` |

On the website the filters combine: tick a care stage in the sidebar, then a depth; the "?" beside each dimension explains its options. A link can carry one filter, as in [projects on code care](https://skyseraph.github.io/awesome-verify/projects/?layer=Code%20care); the search box also matches the words of a summary, so `agent` and `bot` find entries that call themselves that.

## The collection and the report

This collection is a subset of a tech-insight survey of the same field, [AI Native 质量看护](../v1.0-2026-12-26/catalog/README.md), version 1.0 of 2026-12-26. The survey covers the whole field; the collection keeps the two kinds of entry that a list can list and a website can filter — research papers and open-source projects — and leaves the rest in the report:

| The survey covers | In this collection | Where it stays |
| :--- | :--- | :--- |
| Research papers and surveys | yes — [Papers](PAPERS.md) | |
| Open-source projects | yes — [Projects](PROJECTS.md); archived repositories are left out | |
| Benchmarks and datasets | as the papers that introduce them | [Benchmarks catalog](../v1.0-2026-12-26/catalog/benchmarks.md) |
| Expert opinions and disagreements | no | [Viewpoints](../v1.0-2026-12-26/catalog/viewpoints.md) |
| Commercial products | no | [Commercial catalog](../v1.0-2026-12-26/catalog/commercial.md) |
| Standards, patents, industry chain, policy | no | [Ecosystem](../v1.0-2026-12-26/catalog/ecosystem.md) |
| Conferences, journals, courses, communities | no | [Learning resources](../v1.0-2026-12-26/catalog/learning.md) |
| Opportunity gaps | no | [Gaps](../v1.0-2026-12-26/catalog/gaps.md) |

The full report is [report.md](../v1.0-2026-12-26/report.md) in the local insight directory beside this repository (`v1.0-2026-12-26/`). It is not published with this repository: the links in this section resolve only where the two directories sit side by side, and not on GitHub.

### Scope

The field is the system of capabilities that verify and prevent defects in the output of every semantic transformation point on a software workflow where AI does the generating. The care targets are the five stages of the workflow — requirements (intent → specification), design (specification → design), code (design → code), feature (code → feature behaviour), release (feature → version) — plus runtime care after deployment (deployment → operation). The means are the five depths, prevention to specialized, with verification orchestration and benchmarks cutting across every stage. What the collection lists: paper methods and open-source tools, in every delivery form — CLI, CI integration, MCP server, hook, skill, plugin, sandbox, platform.

### What does not belong

- **Coding agents themselves** — general agents, harnesses, skill sets, orchestration desks, context and memory, IDE and terminal products. They are listed only when their contribution is a verification capability.
- **Agent evaluation unrelated to code quality** — leaderboards of general coding agents, ML-engineering and terminal-task benchmarks, LLM application evaluation and observability.
- **Defect repair as such** — it belongs to the generating side. Patch-correctness verification, overfitting, and test sufficiency do belong.
- **LLM application-layer security** — jailbreaks, harmful content, model red-teaming. The security care of software artifacts — code, dependencies, agent extensions — does belong.
- **General AIOps** — log anomaly detection, capacity forecasting, alert noise. Only root-cause diagnosis, escape attribution, and runtime verification belong, as the parts that close the quality loop.
- **General development tools and platforms of the pre-AI era** — only the upstream projects this field relies on directly.
- **Archived repositories, and code that is not published.**

## How the collection is built

- **Where the entries come from.** The papers and projects were surveyed by tech-insight, the skill that also produced the report, in an exhaustive pass over other curated lists, citations, and keyword searches. Every abstract and README was read; the bilingual summaries and the labels were written from what the source says. The collection imports those records and adds none by keyword match.
- **Metadata.** Paper metadata comes from the arXiv API, citation counts and citation links from OpenAlex, and repository metadata from the GitHub API. `npm run sync` refreshes all three.
- **Summaries.** Each entry carries a summary written after reading the paper's abstract or the project's README, in English and Chinese, plus the numbers the authors report. Claims are theirs, not ours.
- **Labels.** Facet labels follow [`data/taxonomy.js`](data/taxonomy.js): contribution, care stage, verification depth, box type, role, and survey coverage for papers; care stage, packaging, verification depth, box type, maturity, governance, and activity for projects. License, language, and star facets are read from GitHub. The care stage is the dimension both lists are grouped by; depth and box type are filled only on the four stages the domain map splits into levels.
- **Venues.** A conference label is recorded only when a source states the acceptance — the arXiv record, the publisher, or the authors' own repository. Everything else is listed as an arXiv preprint.
- **Lists.** This README, [PAPERS.md](PAPERS.md), and [PROJECTS.md](PROJECTS.md) are generated from the same data the website reads (`npm run readme`); each group heading in the lists is followed by the taxonomy's definition of that stage. A list that would outgrow the 512 KB GitHub renders is written in one file per year (a year that is still too long, in parts of its own), so [PAPERS.md](PAPERS.md) is an index of the `PAPERS-<year>.md` and `PAPERS-<year>-<n>.md` files. The records under `data/` are the only thing edited by hand.

## Keeping it current

The scripts need Node.js 24 or later and have no dependencies of their own; only the website does.

```bash
npm run sync         # arXiv, GitHub, and OpenAlex metadata (needs GITHUB_TOKEN for GitHub)
npm run validate     # the collection against the taxonomy and the synced metadata
npm run readme       # regenerate the counts and lists above, PAPERS*.md, and PROJECTS*.md
npm run forms        # regenerate the issue forms from the taxonomy
npm run assets       # regenerate the dark-theme artwork
npm test             # unit tests over the data, the generators, and the site's pure modules
cd site && npm install && npm run build   # the static website
```

Each generator also accepts `--check`, which fails when a generated file is stale; a CI workflow runs these checks on every pull request.

On GitHub, none of this is needed to add an entry: an issue form and a workflow make the draft pull request, a scheduled workflow refreshes the metadata every Monday and republishes the website.

## Contributing

Found a missing paper or project, or a label that fits badly? Open an issue with the *Suggest a paper*, *Suggest a project*, or *Report an error* form: a workflow turns a suggestion into a draft pull request, and a maintainer merges it. The forms are in English and Chinese. 中文说明见 [CONTRIBUTING.md](CONTRIBUTING.md) 的「如何新增」一节；手动添加的步骤和收录标准也在其中。

## License

The code in this repository is released under the [MIT License](LICENSE). The curated collection data under `data/` — summaries, labels, and taxonomy — is released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Metadata under `data/meta/` is copied from arXiv, OpenAlex, and GitHub and remains subject to their terms; the papers and repositories listed here keep their own licenses.

## Acknowledgements

The format follows [Awesome ADE](https://github.com/skyseraph/awesome-ade) and [Awesome GUI Autonomous Testing Agents](https://github.com/awesome-gui-autonomous-testing-agent/awesome-gui-autonomous-testing-agent), built with the same awesome-tech skill. The entries were surveyed with tech-insight; the taxonomy's dimensions and the wording of every option follow that survey's domain map. Citation data is from [OpenAlex](https://openalex.org), paper metadata from [arXiv](https://arxiv.org), and repository metadata from the [GitHub API](https://docs.github.com/rest).
