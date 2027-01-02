// Long-form posts are written in Markdown and loaded with Vite's ?raw suffix. They live apart
// from the post metadata in posts.js, so the metadata can also be imported outside Vite.
import understandingEn from "./blog/understanding-verify.en.md?raw";
import understandingZh from "./blog/understanding-verify.zh.md?raw";
import landscapeEn from "./blog/landscape-2026.en.md?raw";
import landscapeZh from "./blog/landscape-2026.zh.md?raw";

export const blogMarkdown = {
  en: { "understanding-verify": understandingEn, "landscape-2026": landscapeEn },
  zh: { "understanding-verify": understandingZh, "landscape-2026": landscapeZh },
};
