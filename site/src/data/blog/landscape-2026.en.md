This collection holds 1,365 research papers and 837 open-source projects on AI-native quality care. Numbers alone do not show what a field is doing, but read together they show where attention is flowing. This article walks through the collection on its synchronized data of December 28, 2026: how it grew, what researchers study, what builders ship, and where the two meet — and where they do not.

Every figure is drawn from the collection's own data, and most numbers can be checked against a filter on the lists.

## The curve turns up in 2026

![A bar chart of papers per year, from 3 in 2022 to 805 in 2026|Research papers by year of first submission to arXiv.](blog/papers-by-year.en.svg)

More than half of the papers — 805 of 1,365 — appeared on arXiv in 2026; the last two years together account for 1,121. The collection reaches back to 2022, and in 2023 [SWE-bench](paper:2310.06770) turned real GitHub issues into a benchmark for whether coding agents solve problems; it remains the most cited paper in the collection. The testing and review side followed: [TestPilot](paper:2302.06527), [ChatUniTest](paper:2305.04764), and [ChatTESTER](paper:2305.04207) treated unit test generation as a model task, and [LLaMA-Reviewer](paper:2308.11148) gave code review to a review model.

Projects are young and concentrated in the same way. Of the 837 projects, code care claims the overwhelming majority — 622 projects, far ahead of every other stage. Deterministic tools keep growing steadily: [Ruff](project:ruff), [ShellCheck](project:shellcheck), [Trivy](project:trivy), and [Gitleaks](project:gitleaks) represent the road where the verdict comes from a deterministic engine.

## What researchers study

![A bar chart of papers by care stage, with code care first at 823|Research papers by care stage. A paper can sit under several stages.](blog/papers-by-layer.en.svg)

[Code care](papers/?layer=Code%20care) is the largest stage, with 823 papers, and the fastest-growing: both papers and open-source projects concentrate here most. [Benchmarks & evaluation](papers/?layer=Benchmarks%20%26%20evaluation) is second, with 258 papers — the benchmarks that measure the care capabilities themselves are how this field looks at itself.

Under the stages, three things stand out.

**Inside code care, the means spread across five depths.** Prevention and rules do deterministic checks; the semantic depth has a model read the code and judge probabilistically ([PrimeVul](paper:2403.18624), [LLaMA-Reviewer](paper:2308.11148)); the dynamic depth executes and observes ([TestPilot](paper:2302.06527), [CoverUp](paper:2403.16218)); the specialized depth does formal verification, fuzzing, and penetration ([LeanDojo](paper:2306.15626), [Fuzz4All](paper:2308.04748), [PentestGPT](paper:2308.06782), [VulnBot](paper:2501.13411)). All five depths have work, from "never let the bad thing be produced" to domain-deep verification.

**Verification orchestration and runtime care are becoming research positions of their own.** [Verification orchestration](papers/?layer=Verification%20orchestration) has 134 papers, and [runtime care](papers/?layer=Runtime%20care) has 136 — the latter from root-cause diagnosis ([RCACopilot](paper:2305.15778), [RCAgent](paper:2310.16340)) to turning production issues back into test cases.

**Requirements and design care are still thin, but they have a shape.** [Requirements care](papers/?layer=Requirements%20care) has 77 papers and [design care](papers/?layer=Design%20care) 93 — small next to code care's 823, which says the field's center of gravity is still "is the produced artifact right" rather than "is what is written into the specification what the intent asked for." [Spec Kit](project:spec-kit) is the representative project on this side, turning an idea into a specification.

### What the evidence looks like

| Contribution | Papers |
| --- | --- |
| Method | Most papers propose a new way of verifying or preventing defects |
| Benchmark | Much work contributes evaluation benchmarks |
| Empirical study | Evidence gathered by running agents or mining defect reports |
| System | A complete verification agent, bot, or tool |
| Survey | A review or systematization of prior work |
| Position | A research agenda rather than a new artifact |

## What builders ship

![A bar chart of projects by care stage, with code care first at 622|Open-source projects by care stage. A project can span several stages.](blog/projects-by-layer.en.svg)

The project stages tell a different story. The 622 projects in code care are more than seven in ten of all 837, and a large part of them serve coding agents: review, test generation, guardrails, fuzzing, and penetration tools. Release care has only 6 projects — for deciding whether a version can ship, the open-source world still ships few tools.

### What a project looks like

- **Packaging.** Tools and CLIs dominate; frameworks and libraries come next; full applications or platforms are still rare on the verification side.
- **Depth.** Tools at the rules and dynamic depths are most common, and tools at the prevention and specialized depths (formal, penetration) are growing — [Strix](project:strix), [Shannon](project:shannon), and [PentAGI](project:pentagi) are all open-source agents for penetration.
- **Agents they work with.** Many projects name the coding agents they support in the README; [gstack](project:gstack) and [Open Code Review](project:open-code-review) are integrations built directly for coding agents.

## Where research meets practice

The overlap of the two collections is smaller than their sizes suggest. The largest stage on the paper side is code care, and the largest on the project side is it too, but the alignment inside the stages is uneven: benchmarks & evaluation has 258 papers but only 3 projects — most benchmarks that measure care capabilities stay in papers, and few become runnable evaluation frameworks in open source.

Requirements and design are another mismatch. Papers count 170 across [requirements care](papers/?layer=Requirements%20care) and [design care](papers/?layer=Design%20care), and projects 87 across the two; [Spec Kit](project:spec-kit) turns specification-driven development into a usable toolchain, a rare point where both sides are covered.

Runtime care goes both ways. Papers study it 136 times and projects build around it 42 times; root-cause diagnosis is a research line of its own ([RCACopilot](paper:2305.15778), [RCAgent](paper:2310.16340)), but open-source tools that turn production issues back into test cases are still early.

## Worth watching

- **The deterministic base of code care is thickening.** Rule-layer tools ([Ruff](project:ruff), [ShellCheck](project:shellcheck), [Trivy](project:trivy)) grow steadily, which says the road where the verdict comes from a deterministic engine is engineering-reliable.
- **Verification orchestration is becoming a research field of its own.** 134 papers study what to verify, in what order, with which verifier, and how to rule — the control point of the judgement layer that is still open.
- **Penetration-testing agents are appearing in open source.** [Strix](project:strix), [Shannon](project:shannon), and [PentAGI](project:pentagi) hand to agents work that used to need a person; it is one of the fastest-growing directions in the specialized depth.
- **Many benchmarks, few landings.** 258 benchmark papers against 3 projects — the work of measuring the ruler far outruns the work of making it a runnable tool, and that is the clearest gap in the open-source world.

The full classification and search live in the [papers list](papers/), the [projects list](projects/), and the [citation graph](graph/); to understand how this field is organized, read [Understanding AI-native quality care](blog/understanding-verify/).
