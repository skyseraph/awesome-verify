// GitHub repository metadata for the project collection: description, stars, forks, language,
// license, topics, dates, and the latest release; and the access every script of the skill shares.
// The token comes from GITHUB_TOKEN when it is set, else from the login of the GitHub CLI; without
// one GitHub allows 60 requests per hour, enough for a small collection.
import { execFileSync } from "node:child_process";
import { REPOSITORY } from "../../site/src/lib/site.js";
import { getJson } from "./http.mjs";

export const GITHUB_API = "https://api.github.com";
// GitHub asks for a name in the User-Agent; the collection's own name tells which repository asks.
export const USER_AGENT = `${REPOSITORY}-sync`;

// "404 Not Found for …" as getText reports a page GitHub does not have.
export const notFound = (error) => /^404/.test(error.message ?? "");

// The content of a GitHub API answer that carries a file, as text.
export const fileText = (answer) => Buffer.from((answer.content ?? "").replaceAll("\n", ""), "base64").toString("utf8");

// The token of the environment, else the login of the GitHub CLI, else none: without a token
// GitHub allows 60 requests an hour and 10 searches a minute. Asked for once a run. The token is
// never printed.
export const githubToken = (() => {
  let found;
  return () => {
    found ??= (() => {
      if (process.env.GITHUB_TOKEN) return { token: process.env.GITHUB_TOKEN, from: "GITHUB_TOKEN" };
      try {
        const token = execFileSync("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
        return token ? { token, from: "the gh CLI login" } : { token: null, from: "none" };
      } catch {
        return { token: null, from: "none" };
      }
    })();
    return found;
  };
})();

// The headers of a request to GitHub: with the token when there is one. A script of the skill that
// is not a collection's own names itself in `userAgent`.
export const githubHeaders = (token = githubToken().token, userAgent = USER_AGENT) => ({
  Accept: "application/vnd.github+json",
  "User-Agent": userAgent,
  "X-GitHub-Api-Version": "2022-11-28",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export async function fetchRepo(repo, headers = githubHeaders()) {
  const item = await getJson(`${GITHUB_API}/repos/${repo}`, { headers });
  return {
    description: item.description ?? "",
    stars: item.stargazers_count,
    forks: item.forks_count,
    language: item.language,
    license: item.license?.spdx_id && item.license.spdx_id !== "NOASSERTION" ? item.license.spdx_id : null,
    topics: item.topics ?? [],
    created: item.created_at.slice(0, 10),
    pushed: item.pushed_at.slice(0, 10),
    homepage: item.homepage?.trim() ? item.homepage.trim() : null,
    archived: item.archived,
  };
}

// The latest published release; repositories without releases have none.
export async function fetchRelease(repo, headers = githubHeaders()) {
  try {
    const release = await getJson(`${GITHUB_API}/repos/${repo}/releases/latest`, { headers });
    return release.tag_name ? { tag: release.tag_name, published: (release.published_at ?? "").slice(0, 10) } : null;
  } catch (error) {
    if (notFound(error)) return null;
    throw error;
  }
}

// What the collection's own sync writes for a repository, in the shape it keeps.
export const fetchProjectMeta = async (repo, headers = githubHeaders()) => ({ ...await fetchRepo(repo, headers), release: await fetchRelease(repo, headers) });

// The README as text, for reading during curation.
export async function fetchReadme(repo, headers = githubHeaders()) {
  try {
    const readme = await getJson(`${GITHUB_API}/repos/${repo}/readme`, { headers });
    return fileText(readme);
  } catch (error) {
    if (notFound(error)) return "";
    throw error;
  }
}
