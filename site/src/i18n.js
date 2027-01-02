// Every piece of interface text, in English and Chinese.
import { STORAGE_PREFIX } from "./lib/site.js";

export const appCopy = {
  en: {
    pageTitle: "Awesome Verify — AI-Native Quality Assurance and Verification: Papers and Open-Source Projects",
    pageDescription: "A curated, filterable collection of research papers and open-source projects for AI-native quality assurance and verification: checking and testing what AI-generated code and coding agents produce, across the software life cycle.",
    themeToggle: "Toggle theme",
    notFound: "Page not found",
    notFoundHint: "This page may have moved. Start again from the home page or one of the lists above.",
    language: "Language",
    english: "English",
    chinese: "Chinese",
    navigation: "Main navigation",
    tabs: { home: "Home", papers: "Papers", projects: "Projects", graph: "Graphs" },
    graphs: { citations: "Citation Graph", code: "Paper–Project Graph", stars: "Project Stars" },
    footerTagline: "A curated collection of research papers and open-source projects for AI-native quality assurance and verification.",
    byline: (author) => `Created by ${author}`,
    footerExplore: "Explore",
    footerProject: "Project",
    footerLinks: [
      ["GitHub repository", ""],
      ["Suggest an entry", "/issues/new/choose"],
      ["How to contribute", "/blob/main/CONTRIBUTING.md"],
    ],
  },
  zh: {
    pageTitle: "Awesome Verify — AI Native 质量看护：论文与开源项目",
    pageDescription: "一个可筛选、可检索的 AI Native 质量看护论文与开源项目精选合集：对 AI 生成的代码与编码智能体产出做验证与测试，贯穿需求、设计、特性、代码、发布与线上各环节。",
    themeToggle: "切换主题",
    notFound: "页面不存在",
    notFoundHint: "这个页面可能已经移动，可以从首页或上方的列表重新开始。",
    language: "语言",
    english: "英文",
    chinese: "中文",
    navigation: "主导航",
    tabs: { home: "首页", papers: "论文", projects: "开源项目", graph: "图谱" },
    graphs: { citations: "引用图谱", code: "论文–项目图谱", stars: "项目星标" },
    footerTagline: "AI Native 质量看护研究论文与开源项目精选合集。",
    byline: (author) => `由 ${author} 创建`,
    footerExplore: "浏览",
    footerProject: "项目",
    footerLinks: [
      ["GitHub 仓库", ""],
      ["推荐条目", "/issues/new/choose"],
      ["参与贡献", "/blob/main/CONTRIBUTING.md"],
    ],
  },
};

export const homeCopy = {
  en: {
    title: { keep: "AI-Native Quality Care", emphasis: "Landscape" },
    lede: "Papers and open-source projects on AI-native quality care, mapped by care stage",
    graphNote: "The paper citation network — the larger a circle, the more that paper is cited in the collection.",
    projectGraphNote: "The open-source projects — the larger a circle, the more GitHub stars.",
    graphLink: "Open the star graph →",
    viewLabel: "Landscape view",
    viewPapers: "Papers",
    viewProjects: "Projects",
    stats: { papers: "papers", projects: "open-source projects", citations: "citation links", code: "paper–project links" },
    recentTitle: "Recently added",
    allPapers: "Papers",
    allProjects: "Projects",
    kinds: { paper: "Paper", project: "Project" },
    guideEyebrow: "Start here",
    guideSummary: "What AI-native quality care is, which care stages and verification levels it has, and how this collection is organized.",
    blogTitle: "From the blog",
    onBlog: "Author's blog",
    series: (name) => `Series · ${name}`,
    allOnBlog: (tag) => `Every #${tag} article on the blog →`,
    alsoOnBlog: "Also on the author's blog ↗",
  },
  zh: {
    title: { keep: "AI Native 质量看护", emphasis: "全景图谱" },
    lede: "AI Native 质量看护论文与开源项目汇总",
    graphNote: "论文引用网络——圆越大，在合集中被引越多。",
    projectGraphNote: "开源项目——圆越大，星标越多。",
    graphLink: "打开项目星标图谱 →",
    viewLabel: "全景图视图",
    viewPapers: "论文",
    viewProjects: "开源项目",
    stats: { papers: "篇论文", projects: "个开源项目", citations: "条引用关系", code: "条论文–项目关联" },
    recentTitle: "最新收录",
    allPapers: "论文",
    allProjects: "开源项目",
    kinds: { paper: "论文", project: "开源项目" },
    guideEyebrow: "从这里开始",
    guideSummary: "什么是 AI Native 质量看护，它由哪些看护环节与验证层组成，以及本合集如何组织。",
    blogTitle: "博客",
    onBlog: "作者博客",
    series: (name) => `专栏 · ${name}`,
    allOnBlog: (tag) => `博客上全部 #${tag} 文章 →`,
    alsoOnBlog: "作者博客上也有本文 ↗",
  },
};

const paperNoun = { en: { before: "", middle: " of ", after: " papers" }, zh: { before: "共 ", middle: " / ", after: " 篇论文" } };
const projectNoun = { en: { before: "", middle: " of ", after: " projects" }, zh: { before: "共 ", middle: " / ", after: " 个开源项目" } };

// Shared by the two list pages; `noun` fills the result count.
const filterText = (noun) => ({
  en: {
    filterLabel: (label) => `Filter ${label}`,
    resultCount: (visible, total) => ({ before: noun.en.before, visible, middle: noun.en.middle, total, after: noun.en.after }),
    includes: "Includes",
    note: "Note",
    explain: (label) => `Explain ${label}`,
    definitions: (label) => `${label} definitions`,
    minimum: (label) => `${label} minimum`,
    maximum: (label) => `${label} maximum`,
    numericRange: "Range",
    publicationYear: "First posted",
    createdYear: "Created",
    filters: "Filters",
    clearAll: "Clear all",
    removeFilter: (label) => `Remove filter: ${label}`,
    searchPlaceholder: "Search title, nickname, author, or arXiv ID",
    projectSearchPlaceholder: "Search name, description, repository, or topic",
    clearSearch: "Clear search",
    sortLabel: "Sort",
    sortOptions: { newest: "Newest", cited: "Most cited", stars: "Most stars", updated: "Recently pushed" },
    rangeHelp: (items) => ({
      summary: "Continuous filters for dates.",
      items,
      note: "Drag either handle; range filters combine with the dimensions above using AND.",
    }),
    yearHelp: { term: "First posted", description: "Keep papers first submitted to arXiv within the selected years." },
    createdHelp: { term: "Created", description: "Keep repositories created within the selected years." },
  },
  zh: {
    filterLabel: (label) => `筛选${label}`,
    resultCount: (visible, total) => ({ before: noun.zh.before, visible, middle: noun.zh.middle, total, after: noun.zh.after }),
    includes: "包含",
    note: "说明",
    explain: (label) => `查看“${label}”的定义`,
    definitions: (label) => `${label}的定义`,
    minimum: (label) => `${label}下限`,
    maximum: (label) => `${label}上限`,
    numericRange: "数值范围",
    publicationYear: "首次公开",
    createdYear: "创建时间",
    filters: "筛选",
    clearAll: "清除全部",
    removeFilter: (label) => `移除筛选：${label}`,
    searchPlaceholder: "搜索标题、简称、作者或 arXiv ID",
    projectSearchPlaceholder: "搜索名称、简介、仓库或主题",
    clearSearch: "清空搜索",
    sortLabel: "排序",
    sortOptions: { newest: "最新公开", cited: "引用最多", stars: "星标最多", updated: "最近提交" },
    rangeHelp: (items) => ({
      summary: "按年份区间连续筛选。",
      items,
      note: "拖动任一滑块即可调整范围；数值条件与上方各维度之间均按“且”组合。",
    }),
    yearHelp: { term: "首次公开", description: "只保留首次提交到 arXiv 的年份落在所选区间内的论文。" },
    createdHelp: { term: "创建时间", description: "只保留仓库创建年份落在所选区间内的项目。" },
  },
});

// What a list says about itself: the shared filter texts plus its own intro, empty state, and paging.
const catalogText = (noun, pageIntro, empty) => Object.fromEntries(["en", "zh"].map((lang) => [lang, {
  ...filterText(noun)[lang],
  pageIntro: pageIntro[lang],
  empty: empty[lang],
  showMore: lang === "zh" ? "显示更多" : "Show more",
  shownOf: lang === "zh" ? (shown, total) => `已显示 ${shown} / ${total}` : (shown, total) => `Showing ${shown} of ${total}`,
}]));

export const papersCopy = catalogText(
  paperNoun,
  { en: "Research on AI-native quality care, labelled along care stage, verification depth, box type, role, survey coverage, and contribution; the filters combine.", zh: "AI Native 质量看护方向的研究论文，按看护环节、验证层、盒型、角色、综述覆盖与贡献类型打标签，可组合筛选。" },
  { en: ["No papers found", "Try removing one of the filters or widening the year range.", "Reset all filters"], zh: ["没有符合条件的论文", "可以尝试减少筛选条件，或扩大年份范围。", "重置全部筛选"] },
);

export const projectsCopy = catalogText(
  projectNoun,
  { en: "Open-source projects that verify and test what AI generates: review bots, test generators, guardrails and sandboxes, static analysis, fuzzers, and the pipelines that orchestrate them.", zh: "对 AI 产出做验证与测试的开源项目：评审 Bot、测试生成器、护栏与沙箱、静态分析、模糊测试器，以及编排它们的流水线。" },
  { en: ["No projects found", "Try removing one of the filters or widening the year range.", "Reset all filters"], zh: ["没有符合条件的开源项目", "可以尝试减少筛选条件，或扩大年份范围。", "重置全部筛选"] },
);

// An English noun takes its singular for a count of one: "1 citation", "2 citations". The count may
// arrive already formatted, and "1K" is a plural.
const counted = (count, singular, plural) => (Number(count) === 1 ? singular : plural);

export const paperCardCopy = {
  en: {
    authors: (count) => `${count} authors`,
    citations: (count) => `${count} ${counted(count, "citation", "citations")}`,
    accepted: "Accepted",
    preprint: "Preprint",
    showAbstract: "Abstract ▾",
    hideAbstract: "Abstract ▴",
    showProfile: "Profile ▾",
    hideProfile: "Profile ▴",
    profileLabel: "Care profile",
    code: "Code",
  },
  zh: {
    authors: (count) => `共 ${count} 位作者`,
    citations: (count) => `${count} 次引用`,
    accepted: "已录用",
    preprint: "预印本",
    showAbstract: "摘要 ▾",
    hideAbstract: "摘要 ▴",
    showProfile: "维度档案 ▾",
    hideProfile: "维度档案 ▴",
    profileLabel: "看护维度档案",
    code: "代码",
  },
};

export const projectCardCopy = {
  en: { showProfile: "Profile ▾", hideProfile: "Profile ▴", profileLabel: "Care profile", docs: "Documentation", paper: "Paper", noLicense: "no license", stars: (count) => `${count} ${counted(count, "star", "stars")}` },
  zh: { showProfile: "维度档案 ▾", hideProfile: "维度档案 ▴", profileLabel: "看护维度档案", docs: "文档", paper: "论文", noLicense: "无许可证", stars: (count) => `${count} 星标` },
};

export const profileCopy = {
  en: { citations: (count) => `${count} ${counted(count, "citation", "citations")} (OpenAlex)`, stars: (count) => `${count} ${counted(count, "star", "stars")}`, maintainers: "Maintained by", license: "License", language: "Written in", latestRelease: "Latest release", firstPosted: "First posted", created: "Created", lastPush: "Last push", repository: "Repository", noLicense: "Not specified" },
  zh: { citations: (count) => `${count} 次引用（OpenAlex）`, stars: (count) => `${count} 星标`, maintainers: "维护者", license: "许可证", language: "实现语言", latestRelease: "最新版本", firstPosted: "首次公开", created: "创建时间", lastPush: "最近提交", repository: "仓库", noLicense: "未声明" },
};

export const detailCopy = {
  en: {
    summary: "Summary",
    abstract: "Abstract",
    profile: "Care profile",
    topics: "Topics",
    references: "Cites in the collection",
    citedBy: "Cited by in the collection",
    code: "Code in the collection",
    papers: "Papers in the collection",
    noCitations: "None in the collection yet.",
    showAll: (count) => `Show all ${count}`,
    showFewer: "Show fewer",
    similar: { papers: "Similar papers", projects: "Similar projects" },
    paper: "Paper",
    copied: "Copied",
    bibtex: "BibTeX",
    copyBibtex: "Copy BibTeX",
    graph: "Citation graph",
    codeGraph: "Paper–project graph",
    notFound: "This entry is not in the collection.",
    arxiv: "arXiv",
    pdf: "PDF",
    github: "GitHub",
  },
  zh: {
    summary: "一句话概括",
    abstract: "摘要",
    profile: "看护维度档案",
    topics: "主题标签",
    references: "引用的库内论文",
    citedBy: "被库内论文引用",
    code: "库内开源实现",
    papers: "库内论文",
    noCitations: "库内暂无。",
    showAll: (count) => `显示全部 ${count} 项`,
    showFewer: "收起",
    similar: { papers: "相似论文", projects: "相似项目" },
    paper: "论文",
    copied: "已复制",
    bibtex: "BibTeX",
    copyBibtex: "复制 BibTeX",
    graph: "引用图谱",
    codeGraph: "论文–项目图谱",
    notFound: "库中没有这一条目。",
    arxiv: "arXiv",
    pdf: "PDF",
    github: "GitHub",
  },
};

const graphText = {
  en: {
    controls: "Graph zoom controls",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetView: "Reset graph view",
    hint: "Drag to pan · scroll or pinch to zoom",
    selectHint: "Click a node to see the entry, what it links to, and what links to it.",
    noEdges: "There are no links in this graph yet.",
    older: "Older",
    newer: "Newer",
    cites: "cites",
    viewDetails: "View details",
    openExternal: "Open ↗",
    references: "Links to",
    citedBy: "Linked from",
    citedByCorpus: "cited by in the collection",
    referencesInCorpus: (count) => counted(count, "link to in the collection", "links to in the collection"),
    noReferences: "No links to another visible entry.",
    noCitations: "No visible entry links here yet.",
    code: "code",
    paper: "paper",
    papers: "papers",
    projects: "projects",
    totalCitations: (count) => `${counted(count, "citation", "citations")} (OpenAlex)`,
    stars: (count) => counted(count, "star", "stars"),
    source: "OpenAlex",
    curated: "curated",
  },
  zh: {
    controls: "图谱缩放控制",
    zoomIn: "放大",
    zoomOut: "缩小",
    resetView: "重置图谱视图",
    hint: "拖动平移 · 滚轮或双指缩放",
    selectHint: "点击节点，查看该条目、它指向谁，以及谁指向它。",
    noEdges: "当前图谱中还没有连线。",
    older: "较早",
    newer: "较新",
    cites: "引用",
    viewDetails: "查看详情",
    openExternal: "打开 ↗",
    references: "指向",
    citedBy: "来自",
    citedByCorpus: "合集内被引",
    // Chinese has no plural: these are functions like their English counterparts, and take no count.
    referencesInCorpus: () => "合集内引用",
    noReferences: "没有指向其他可见条目的连线。",
    noCitations: "还没有可见条目连到这里。",
    code: "官方代码",
    paper: "论文",
    papers: "论文",
    projects: "开源项目",
    totalCitations: () => "次引用（OpenAlex）",
    stars: () => "星标",
    source: "OpenAlex",
    curated: "人工整理",
  },
};

export const graphCopy = {
  en: {
    ...graphText.en,
    title: { citations: "Citation topology", code: "Paper–project links", stars: "Projects by stars" },
    legend: { citations: "Node size = citations inside this collection", code: "Node size = citations (papers) or stars (projects)", stars: "Node size = GitHub stars" },
    networkLabel: (n, e) => `Citation network with ${n} papers and ${e} citations inside the collection`,
    codeNetworkLabel: (p, q, e) => `Paper-project network with ${p} papers, ${q} projects, and ${e} links`,
    starsNetworkLabel: (q) => `The collection's open-source projects by GitHub stars: ${q} projects`,
    pageIntro: (n, e) => `Arrows run from a paper to the papers it cites. ${n} papers and ${e} citations inside the collection.`,
    codePageIntro: (p, q, e) => `Links join a paper to the open-source project that hosts its official code. ${p} papers, ${q} projects, and ${e} links.`,
    starsPageIntro: (q) => `Every open-source project in the collection, its circle sized by GitHub stars. ${q} projects.`,
  },
  zh: {
    ...graphText.zh,
    title: { citations: "引用关系图谱", code: "论文–项目关联图谱", stars: "项目星标全景" },
    legend: { citations: "节点大小代表在本合集内被引用的次数", code: "节点大小：论文按被引次数，项目按星标数", stars: "节点大小代表星标数" },
    networkLabel: (n, e) => `包含 ${n} 篇论文和 ${e} 条合集内引用关系的图谱`,
    codeNetworkLabel: (p, q, e) => `包含 ${p} 篇论文、${q} 个开源项目和 ${e} 条关联的图谱`,
    starsNetworkLabel: (q) => `按 GitHub 星标排列的 ${q} 个开源项目`,
    pageIntro: (n, e) => `箭头从论文指向它引用的论文。共 ${n} 篇论文、${e} 条合集内引用。`,
    codePageIntro: (p, q, e) => `连线把论文与收录其官方代码的开源项目相连。共 ${p} 篇论文、${q} 个开源项目、${e} 条关联。`,
    starsPageIntro: (q) => `合集的全部开源项目，圆的大小代表星标数。共 ${q} 个。`,
  },
};

export const graphExplorerCopy = {
  en: { datasetLabel: "Graph collection", searchLabel: "Find a node", searchPlaceholder: "Search title, nickname, or repo", noResults: "No matching entry." },
  zh: { datasetLabel: "图谱类别", searchLabel: "查找节点", searchPlaceholder: "搜索标题、简称或仓库名", noResults: "没有匹配的条目。" },
};

export const blogCopy = {
  en: { back: "← All posts", contents: "In this guide", missing: "This post does not exist." },
  zh: { back: "← 全部文章", contents: "本文目录", missing: "这篇文章不存在。" },
};

export function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}-lang`);
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

// item[fieldZh] in Chinese, item[field] otherwise.
export const localized = (item, field, lang) => item[lang === "zh" ? `${field}Zh` : field];
