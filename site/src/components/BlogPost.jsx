import { useEffect, useState } from "react";
import { blogMarkdown } from "../data/blogMarkdown.js";
import { blogPosts } from "../data/posts.js";
import { appCopy, blogCopy, localized } from "../i18n.js";
import { longDate } from "../lib/format.js";
import { headings } from "../lib/markdown.js";
import { BASE, PATHS, postPath } from "../lib/navigation.js";
import { SITE_NAME } from "../lib/site.js";
import Markdown from "./Markdown.jsx";

// A guide keeps its table of contents in a sticky column; shorter posts read in one column.
export default function BlogPost({ lang, postId }) {
  const post = blogPosts.find((item) => item.id === postId);
  const copy = blogCopy[lang];
  const [active, setActive] = useState("");
  const title = post ? localized(post, "title", lang) : copy.missing;
  const body = post ? blogMarkdown[lang][post.id] ?? blogMarkdown.en[post.id] : "";
  const toc = post?.guide ? headings(blogMarkdown[lang][post.id] ?? "") : [];

  useEffect(() => {
    document.title = `${title} — ${SITE_NAME}`;
    return () => { document.title = appCopy[lang].pageTitle; };
  }, [title, lang]);

  // The heading in view is the one the table of contents highlights.
  useEffect(() => {
    if (toc.length === 0) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-10% 0px -70% 0px" });
    for (const heading of toc) {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [toc, lang]);

  if (!post) {
    return (
      <div className="container page-body not-found">
        <h1>{copy.missing}</h1>
        <a className="detail-action" href={PATHS.home}>{appCopy[lang].tabs.home}</a>
      </div>
    );
  }

  return (
    <article className={`container blog-article${post.guide ? " blog-article--guide" : ""}`}>
      <a className="blog-back-link" href={`${PATHS.home}#blog`}>{copy.back}</a>
      <header className="blog-article-header">
        <div className="blog-article-meta">
          <span>{localized(post, "kind", lang)}</span>
          <time dateTime={post.published}>{longDate(post.published, lang)}</time>
        </div>
        <h1>{title}</h1>
      </header>
      {post.guide ? (
        <div className="blog-guide-layout">
          {toc.length > 1 && (
            <nav className="blog-toc" aria-label={copy.contents}>
              <strong>{copy.contents}</strong>
              <ul>
                {toc.map((heading) => (
                  <li className={`blog-toc-item--level-${heading.level}${active === heading.id ? " is-active" : ""}`} key={heading.id}>
                    <a href={`#${heading.id}`}>{heading.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="blog-markdown"><Markdown text={body} base={BASE} /></div>
        </div>
      ) : (
        <div className="blog-markdown"><Markdown text={body} base={BASE} /></div>
      )}
    </article>
  );
}
