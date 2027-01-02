// Where the site is published. Change the owner or repository name to publish elsewhere; the
// GitHub Pages origin, the repository URL, and (with it) the base path in vite.config.js follow.
// The Chinese name of the site, shown in the Chinese interface, is "Awesome Verify · AI Native 质量看护".
export const OWNER = "skyseraph";
export const REPOSITORY = "awesome-verify";
// The collection's author, named in the footer; the link goes to the blog that tells the story
// behind the entries. The address follows OWNER, so change it only when the blog lives elsewhere.
export const AUTHOR_NAME = "skyseraph";
export const AUTHOR_URL = `https://${OWNER}.github.io`;

export const SITE_ORIGIN = import.meta.env?.VITE_SITE_ORIGIN ?? `https://${OWNER}.github.io`;
export const REPO_URL = import.meta.env?.VITE_REPO_URL ?? `https://github.com/${OWNER}/${REPOSITORY}`;
export const SITE_NAME = "Awesome Verify";

// Theme and language are remembered per collection: the sites of one owner share localStorage, so a
// key without the repository name would make two collections switch theme together. index.html
// cannot import, so it carries the placeholder and vite.config.js fills it in (withStorageKeys).
export const STORAGE_PREFIX = REPOSITORY;
export const withStorageKeys = (html) => html.replaceAll("%REPOSITORY%", STORAGE_PREFIX);

// The brand in the header is the repository's name: its first word light, the rest bold
// ("awesome ade"). A repository of one word is shown in one piece.
export const brandParts = (repository = REPOSITORY) => {
  const [first, ...rest] = repository.split("-");
  return [first, rest.join("-")];
};
