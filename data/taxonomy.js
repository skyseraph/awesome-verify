// Faceted taxonomy for the two collections. Values within one dimension combine with OR; active
// dimensions combine with AND. Dimensions whose options come from live metadata (license,
// implementation language, stars) are built in the catalog from the data, not listed here.

// `onlyWhen` names a condition on another dimension under which this one is filled at all. The
// verification depth and the box type exist only for entries placed on one of the four care stages
// that the domain map splits into levels; the validator reports an entry that fills them elsewhere.
const dimension = (id, label, labelZh, summary, summaryZh, items, note, noteZh, onlyWhen) => ({
  id,
  label,
  labelZh,
  help: { summary, summaryZh, items, ...(note ? { note, noteZh } : {}) },
  options: items.map(({ value }) => ({ value, label: value })),
  ...(onlyWhen ? { onlyWhen } : {}),
});

// The stages of the care workflow that are split into levels (L0 prevention to L4 specialized) in
// the domain map of the report. Release, runtime, orchestration, and benchmarks span levels and
// carry neither a depth nor a box; so does the whole-lifecycle stage.
const ONLY_LEVELLED = {
  dimension: "layer",
  values: ["Requirements care", "Design care", "Feature care", "Code care"],
};

const option = (value, labelZh, description, descriptionZh) => ({ value, labelZh, description, descriptionZh });

// The care stages both collections are organized by: the AI-native software workflow from intent to
// production, plus verification orchestration and benchmarks, which cut across every stage, and the
// whole lifecycle for surveys that span most of them. Papers and projects share the options and
// their criteria; only the dimension's summary and note are worded apart. The whole lifecycle is
// for surveys and studies, which are papers, so the project collection lists the other eight only.
const LAYERS = [
  option("Requirements care", "需求看护",
    "Checking that what is written into the specification is what the intent asked for: traceability between intent, specification, design, code and tests, and semantic review of requirement quality and intent consistency. Generating requirements itself does not count.",
    "检查写进规格的是否是意图要的：意图、规格、设计、代码与用例之间的追溯链，以及对需求质量与意图一致性的语义检视。需求生成本身不算。"),
  option("Design care", "设计看护",
    "Checking design artifacts against the specification and keeping the architectural baseline: interface contracts and architecture rules, consistency between specification, design and code, and contract-based interface testing. Design generation itself does not count.",
    "对照规格检查设计产物、守住架构基线：接口契约与架构规则，规格、设计与代码之间的一致性，以及以契约为依据的接口测试。设计生成本身不算。"),
  option("Feature care", "特性看护",
    "Verifying that a feature behaves as specified and that its tests really test it: test case quality review, functional, integration and end-to-end testing, and compatibility or performance checks at the feature level. Function-level unit tests belong to Code care.",
    "验证特性的行为符合规格、测试确实测住了它：用例质量检视，功能、集成与端到端测试，以及特性级的兼容与性能验证。函数级的单元测试归代码看护。"),
  option("Code care", "代码看护",
    "Checking the code change and what derives from it: prevention before code is produced, agent guardrails and sandboxes, static analysis and deterministic rules, AI code review and semantic defect detection, unit test generation, mutation testing, fuzzing, formal verification and penetration testing of software.",
    "检查代码变更及其派生物：产出代码之前的预防、智能体运行时护栏与沙箱、静态分析与确定性规则、AI 代码评审与语义缺陷检测、单元测试生成、变异测试、模糊测试、形式化验证与针对软件的渗透测试。"),
  option("Release care", "发布看护",
    "Deciding whether a version can ship: version-level system testing, release evidence, upgrade and compatibility checks, release drills. Feature-level tests belong to Feature care; what happens after deployment belongs to Runtime care.",
    "判断一个版本能否上线：版本级系统测试、放行证据、升级与兼容检查、发布演练。特性级的测试归特性看护，部署之后的事归线上与运行时看护。"),
  option("Runtime care", "线上与运行时看护",
    "Care that continues after deployment and closes the loop: canary and rollout verification, runtime monitoring and verification, root-cause analysis and escape attribution, turning production issues back into test cases, and auditing agent trajectories. General operations platforms do not count.",
    "部署之后仍在继续并闭环的看护：灰度与金丝雀验证、运行时监控与验证、根因诊断与逃逸归因、把线上问题回流成用例，以及智能体轨迹审计。通用运维平台不算。"),
  option("Verification orchestration", "验证编排",
    "Deciding what to verify, in what order, with which verifier, and how to rule: verification routing, cross-checking with heterogeneous verifiers, quality-gate pipelines, and studies of verifier reliability. Work on a single verification capability belongs to its own stage.",
    "决定验什么、按什么顺序、用谁来验、结论怎么裁：验证路由、异构验证器交叉校验、质量门流水线，以及对验证器可靠性的研究。单一验证能力的工作归它各自的环节。"),
  option("Benchmarks & evaluation", "评测基准",
    "Benchmarks that measure the care capabilities themselves: for code reviewers, test generation, defect detection, vulnerability detection, formal proving and verifiers, plus coding benchmarks used as external exams. Leaderboards of general coding agents do not count.",
    "衡量看护能力本身高下的基准：代码评审器、测试生成、缺陷检测、漏洞检测、形式化证明与验证器的基准，以及被当作外部考卷的编码基准。通用编码智能体的榜单不算。"),
  option("Whole lifecycle", "全作业流",
    "Surveys and studies that span most of the care stages and have no single stage they mainly serve.",
    "横跨大部分看护环节、没有单一主导环节的综述与研究。"),
];

// The vertical axis of the domain map: the depth of the verification means, from changing the
// conditions of generation to domain-deep verification.
const DEPTHS = [
  option("Prevention", "事前预防",
    "Changing the conditions of generation or blocking a dangerous action before the problem is produced: constraints injected at generation time, self-review before commit, agent guardrails, sandboxed execution. Running a linter before commit does not count; that is Rules.",
    "在问题产出之前改变生成条件或拦截危险动作：生成时约束注入、提交前自审、智能体运行时护栏、沙箱执行。提交前跑 linter 不算，那是规则层。"),
  option("Rules", "规则",
    "Deterministic checks: static analysis, type and dependency checks, architecture and contract rules, trace-link integrity. A model may help write the rule, but the verdict comes from a deterministic engine.",
    "确定性检查：静态分析、类型与依赖检查、架构与契约规则、追溯链完整性。模型可以帮忙写规则，但判定由确定性引擎给出。"),
  option("Semantic", "语义",
    "A model reads the artifact and gives a judgement without executing anything: code review, requirement or test case quality review, consistency checks between documents and code, semantic defect detection. The conclusion is probabilistic.",
    "模型读懂产物后给出判断，不执行任何东西：代码评审、需求或用例质量检视、文档与代码的一致性比对、语义缺陷检测。结论是概率性的。"),
  option("Dynamic", "动态",
    "Executing the artifact under test and observing its behaviour: unit, interface, integration and end-to-end testing, test oracles, mutation testing, differential and regression testing.",
    "执行被验对象并观察行为：单元、接口、集成与端到端测试，测试预言，变异测试，差分与回归测试。"),
  option("Specialized", "专项",
    "Domain-deep verification: formal verification and proof, fuzzing, penetration testing, performance and compatibility matrices.",
    "领域深度验证：形式化验证与证明、模糊测试、渗透测试、性能与兼容矩阵。"),
];

// How much of the inside of the artifact under test the verifier can see. An entry takes the
// dominant box of its cell: a coarse label. In the specialized level, formal methods are white-box
// and fuzzing and penetration testing black-box, and the cell is labelled white-box.
const BOXES = [
  option("White-box", "白盒",
    "The verifier works on structure it can see directly: source, types, dependency graphs, formal specifications. The rules level is mostly white-box.",
    "验证器直接看得到结构：源码、类型、依赖图、形式规约。规则层以白盒为主。"),
  option("Semantic white-box", "语义白盒",
    "A model reads the artifact and reasons about it without executing. It sees the inside the way white-box testing does, but its verdict is a probabilistic judgement rather than a deterministic one.",
    "模型读懂产物后推理，不执行。像白盒一样看得到内部，但结论是概率判断而非确定性判定。"),
  option("Grey-box", "灰盒",
    "Partly inside: constraints or guardrails are injected into the generation or execution process, or the run is isolated, without full visibility of the artifact.",
    "部分可见：在生成或执行过程中注入约束或护栏，或者把运行隔离开来，并不完全看得到产物内部。"),
  option("Black-box", "黑盒",
    "The verdict comes from executing the artifact and observing behaviour: tests, fuzzing, penetration testing, end-to-end runs.",
    "结论来自执行被验对象并观察行为：测试、模糊测试、渗透测试、端到端运行。"),
];

const DEPTH_SUMMARY = [
  "The five levels of verification by depth, the vertical axis of the domain map in the report.",
  "验证手段按深度分的五层，是报告里领域地图的纵轴。",
];
const DEPTH_NOTE = [
  "Fill this only for entries placed on a specific level; the Release, Runtime, Orchestration and Benchmarks stages span levels, so leave it empty there.",
  "只给挂在具体层上的条目填写；发布、线上与运行时、验证编排、评测基准四个环节跨层，留空。",
];
const BOX_SUMMARY = [
  "How much of the inside of the artifact under test the verifier can see.",
  "验证器对被验对象看得到多少内部。",
];

export const paperDimensions = [
  dimension(
    "contribution",
    "Contribution",
    "贡献类型",
    "The kind of contribution a paper makes to AI-native quality care. A paper can combine several.",
    "论文对 AI Native 质量看护做出的贡献类型，一篇论文可以兼有多类。",
    [
      option("Method", "方法",
        "A new way of verifying or preventing defects: a formulation, algorithm, prompting strategy, oracle, guardrail, or analysis procedure, evaluated on code, systems, or benchmarks.",
        "新的验证或预防方法：问题建模、算法、提示策略、测试预言、护栏或分析过程，并在代码、系统或基准上评估。"),
      option("System", "系统",
        "A complete verification agent, bot, or tool, presented with its architecture and how it is used.",
        "一个完整的验证智能体、Bot 或工具，给出其架构与用法。"),
      option("Benchmark", "基准",
        "A new benchmark, task set, or evaluation harness for a care capability: code review, test generation, defect or vulnerability detection, formal proving.",
        "面向某项看护能力的新基准、任务集或评测框架：代码评审、测试生成、缺陷或漏洞检测、形式化证明。"),
      option("Empirical study", "实证研究",
        "Evidence gathered by running agents, mining bug reports, or measuring judge behaviour, where the finding matters more than a new tool. Includes large-scale comparisons or replications of existing tools.",
        "通过运行智能体、挖掘缺陷报告或测量评判行为获得的证据，结论比新工具更重要；包括对已有工具的大规模对比与复现。"),
      option("Survey", "综述",
        "A review or systematization of prior work.",
        "对已有工作的梳理与系统化。"),
      option("Position", "观点",
        "An argument, vision, or research agenda rather than a new artifact.",
        "提出观点、愿景或研究议程，而非新的成果实体。"),
    ],
  ),
  dimension(
    "layer",
    "Care stage",
    "看护环节",
    "The stage of the AI-native care workflow a paper studies or builds. The project collection and this README are organized by the same stages.",
    "论文研究或构建的是 AI Native 看护作业流的哪个环节。开源项目合集与 README 按同样的环节组织。",
    LAYERS,
    "Label the stages a paper studies or builds, not every stage its system happens to touch.",
    "标注论文研究或构建的环节，而不是其系统恰好涉及的每一环。",
  ),
  dimension(
    "depth",
    "Verification depth",
    "验证层",
    ...DEPTH_SUMMARY,
    DEPTHS,
    ...DEPTH_NOTE,
    ONLY_LEVELLED,
  ),
  dimension(
    "box",
    "Box type",
    "盒型",
    ...BOX_SUMMARY,
    BOXES,
    ...DEPTH_NOTE,
    ONLY_LEVELLED,
  ),
  dimension(
    "role",
    "Role",
    "角色",
    "Where a paper sits in the field, by citation and time window, as judged during the tech-insight survey.",
    "按被引与时间窗给的定位，取自 tech-insight 的角色判定。",
    [
      option("Classic", "经典",
        "Foundational, highly cited, used as a baseline or starting point by later work, and still cited.",
        "奠基性、高被引、被后续工作当作基线或出发点，且仍在被引用。"),
      option("Authoritative", "权威",
        "Published at a top venue of the field or from a core research group, and widely adopted.",
        "发表在本领域公认的顶级会议或期刊，或出自该方向的核心研究组，并被广泛采用。"),
      option("Frontier", "前沿",
        "Pushes the technical boundary or opens a new route, within the time window: the last 12 months for emerging techniques, 24 otherwise.",
        "推进了技术边界或代表新路线，且在时间窗口内：新兴技术近 12 个月，其余近 24 个月。"),
      option("Latest", "最新",
        "The most recent half of the time window: 6 months for emerging techniques, 12 otherwise.",
        "时间窗口内最近的一半：新兴技术近 6 个月，其余近 12 个月。"),
      option("Other", "其它",
        "None of the four above fits yet. An exhaustive collection keeps such papers rather than dropping them.",
        "还够不上前四个。穷尽级采集不因为定不了角色就不收。"),
    ],
    "A paper can carry several roles. Other does not mean unimportant, only that it does not qualify for the other four yet.",
    "一个条目可以兼有多个角色；「其它」不表示不重要，只表示还够不上前四个。",
  ),
  dimension(
    "novelty",
    "Survey coverage",
    "综述覆盖",
    "Whether the paper appeared after the cut-off of the most recent survey covering its cell. Surveys in this field date quickly; this dimension finds the work they have not caught up with.",
    "这篇论文是否发表于覆盖它所在格子的最新综述的截稿日之后。这个领域的综述更新很快，这个维度帮读者找到综述还没来得及收纳的工作。",
    [
      option("After the latest survey", "综述截稿后的新进展",
        "Published after the cut-off date of the newest survey covering its cell, so no survey in this collection covers it.",
        "发表于覆盖其所在格子的最新综述的截稿日之后，本合集里的综述都没有覆盖它。"),
      option("Covered by surveys", "综述已覆盖",
        "Published on or before that cut-off date.",
        "发表于该截稿日或之前。"),
    ],
  ),
  dimension(
    "artifact",
    "Artifact",
    "开源成果",
    "What the paper releases. This collection tracks official code repositories.",
    "论文公开的成果，本合集收录官方代码仓库。",
    [
      option("Code", "代码",
        "An official open-source implementation is linked in this collection.",
        "本合集收录了其官方开源实现。"),
    ],
  ),
];

export const projectDimensions = [
  dimension(
    "layer",
    "Care stage",
    "看护环节",
    "The stage of the AI-native care workflow a project is built for. A project can serve several. The paper collection is organized by the same stages, plus the whole lifecycle for surveys.",
    "项目为之而建的是 AI Native 看护作业流的哪个环节，一个项目可以服务多个环节。论文合集按同样的环节组织，另有给综述用的全作业流。",
    LAYERS.filter(({ value }) => value !== "Whole lifecycle"),
    "Label the stages a project is built for, not every stage a user's workflow happens to pass through.",
    "标注项目为之而建的环节，而不是用户的流程恰好经过的每一环。",
  ),
  dimension(
    "package",
    "Packaging",
    "交付形态",
    "How a project is delivered and used.",
    "项目的交付与使用形态。",
    [
      option("Framework", "框架",
        "A framework that testing or review agents or pipelines are built on: it supplies the structure and the user fills in the pieces.",
        "测试或评审智能体、流水线搭在其上的框架：提供结构，使用者往里填内容。"),
      option("Library or SDK", "库或 SDK",
        "Programmable components imported into other code.",
        "导入其他代码使用的可编程组件。"),
      option("Tool or CLI", "工具或命令行",
        "A standalone tool or command-line program that does one verification job.",
        "独立完成一项验证工作的工具或命令行程序。"),
      option("Integration", "集成与插件",
        "A CI integration, GitHub Action, Git hook, MCP server, editor or agent plugin for another tool.",
        "CI 集成、GitHub Action、Git 钩子、MCP 服务器、给编辑器或智能体写的插件。"),
      option("Application or platform", "应用或平台",
        "An application with a web interface of its own, or a platform that hosts several verification capabilities.",
        "带自有网页界面的应用，或承载多种验证能力的平台。"),
      option("Service or environment", "服务或环境",
        "A hosted or self-hosted service without much of a user interface, a sandbox, a container image, or a runtime environment.",
        "界面不多、以服务形式提供的托管或自托管组件，沙箱，容器镜像，或运行环境。"),
    ],
  ),
  dimension(
    "depth",
    "Verification depth",
    "验证层",
    ...DEPTH_SUMMARY,
    DEPTHS,
    ...DEPTH_NOTE,
    ONLY_LEVELLED,
  ),
  dimension(
    "box",
    "Box type",
    "盒型",
    ...BOX_SUMMARY,
    BOXES,
    ...DEPTH_NOTE,
    ONLY_LEVELLED,
  ),
  dimension(
    "maturity",
    "Maturity",
    "成熟度",
    "How far a project has come, as judged when it was surveyed.",
    "项目到了什么阶段，取自采集时的判断。",
    [
      option("Production", "生产可用",
        "The README says it is ready for production use, or a company supports it and releases it continuously.",
        "README 明确可用于生产环境，或有公司支持与持续发布。"),
      option("Experimental", "实验性",
        "Research code or a personal project, still under development and without validation in production.",
        "研究代码或个人项目，仍在开发，缺少生产环境的验证。"),
      option("Proof of concept", "概念验证",
        "The authors describe it as a demonstration or a prototype.",
        "作者自述是演示或原型。"),
      option("Archived", "已归档",
        "Marked as archived on GitHub, or in fact no longer maintained.",
        "GitHub 标记为归档，或事实停更。"),
    ],
  ),
  dimension(
    "governance",
    "Governance",
    "治理",
    "Who starts and maintains the project.",
    "谁发起并维护这个项目。",
    [
      option("Company-backed", "公司主导",
        "Started or mainly maintained by a company, including a project with an open core.",
        "由一家公司发起或主要维护，包括开源核心（open-core）的项目。"),
      option("Community", "社区",
        "Maintained by a community outside a foundation.",
        "基金会之外的社区维护。"),
      option("Individual", "个人",
        "Maintained by an individual.",
        "个人维护。"),
      option("Foundation", "基金会",
        "Governed by a foundation.",
        "由基金会治理。"),
    ],
  ),
  dimension(
    "activity",
    "Activity",
    "活跃度",
    "How active the repository was over the last 90 days, as seen when it was surveyed.",
    "采集时仓库近 90 天的活跃情况。",
    [
      option("High", "高",
        "Frequent commits in the last 90 days, with issues answered and releases coming steadily.",
        "近 90 天提交频繁，issue 有人回应，发布节奏稳定。"),
      option("Medium", "中",
        "Some commits in the last 90 days, but not frequent.",
        "近 90 天有提交，但不频繁。"),
      option("Low", "低",
        "No commits in the last 90 days.",
        "近 90 天没有提交。"),
    ],
  ),
];

// Labels for metadata-driven project facets. Options are built from the data in the catalog.
export const projectMetaDimensions = [
  {
    id: "license",
    label: "License",
    labelZh: "许可证",
    help: {
      summary: "The license detected in the repository by GitHub.",
      summaryZh: "GitHub 从仓库中识别到的许可证。",
    },
  },
  {
    id: "language",
    label: "Written in",
    labelZh: "实现语言",
    help: {
      summary: "The primary programming language GitHub detects in the repository.",
      summaryZh: "GitHub 识别到的仓库主要编程语言。",
    },
  },
  {
    id: "stars",
    label: "GitHub stars",
    labelZh: "GitHub 星标",
    help: {
      summary: "Repository stars at the last sync.",
      summaryZh: "最近一次同步时的仓库星标数。",
    },
  },
];

export const starBuckets = [
  { value: "50k+", min: 50000 },
  { value: "10k–50k", min: 10000, max: 49999 },
  { value: "1k–10k", min: 1000, max: 9999 },
  { value: "under 1k", max: 999 },
];

export const LICENSE_LABELS = {
  mit: "MIT",
  "apache-2.0": "Apache-2.0",
  "agpl-3.0": "AGPL-3.0",
  "gpl-3.0": "GPL-3.0",
  "gpl-2.0": "GPL-2.0",
  "lgpl-3.0": "LGPL-3.0",
  "lgpl-2.1": "LGPL-2.1",
  "mpl-2.0": "MPL-2.0",
  "bsd-3-clause": "BSD-3-Clause",
  "bsd-2-clause": "BSD-2-Clause",
  unlicense: "Unlicense",
  "0bsd": "BSD-0-Clause",
  isc: "ISC",
  "cc0-1.0": "CC0-1.0",
  postgresql: "PostgreSQL",
  "artistic-2.0": "Artistic-2.0",
  "epl-2.0": "EPL-2.0",
  "eupl-1.2": "EUPL-1.2",
  "zlib": "Zlib",
  "ncsa": "NCSA",
  "wtfpl": "WTFPL",
  "ms-pl": "MS-PL",
  "ofl-1.1": "OFL-1.1",
  "cc-by-sa-4.0": "CC-BY-SA-4.0",
  other: "Other",
  none: "Not specified",
};
