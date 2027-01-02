import React from "react";
import { blocks, darkImage, inlineTokens, resolveImage, resolveLink, slug } from "../lib/markdown.js";

function inline(tokens, base, prefix = "") {
  return tokens.map((token, index) => {
    const key = `${prefix}${index}`;
    switch (token.type) {
      case "strong": return <strong key={key}>{inline(token.children, base, key)}</strong>;
      case "em": return <em key={key}>{inline(token.children, base, key)}</em>;
      case "code": return <code key={key}>{token.text}</code>;
      case "link": {
        const href = resolveLink(token.href, base);
        return token.external
          ? <a href={href} target="_blank" rel="noreferrer" key={key}>{inline(token.children, base, key)}</a>
          : <a href={href} key={key}>{inline(token.children, base, key)}</a>;
      }
      default: return <React.Fragment key={key}>{token.text}</React.Fragment>;
    }
  });
}

// The body of a blog post. The Markdown is read by lib/markdown.js; this only turns the blocks
// into elements. A figure saved as an SVG is drawn for the page's theme: the light file, or the
// dark file generated next to it.
export default function Markdown({ text, base }) {
  return blocks(text).map((block, index) => {
    switch (block.type) {
      case "h": return React.createElement(`h${block.level}`, { id: slug(block.text), key: index }, inline(inlineTokens(block.text), base));
      case "list": {
        const Tag = block.ordered ? "ol" : "ul";
        return <Tag key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{inline(inlineTokens(item), base, itemIndex)}</li>)}</Tag>;
      }
      case "quote": return <blockquote key={index}>{inline(inlineTokens(block.text), base)}</blockquote>;
      case "table": return (
        <div className="blog-table" key={index}>
          <table>
            <thead><tr>{block.head.map((cell, cellIndex) => <th key={cellIndex}>{inline(inlineTokens(cell), base)}</th>)}</tr></thead>
            <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{inline(inlineTokens(cell), base)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      case "code": return <pre key={index}><code>{block.text}</code></pre>;
      case "hr": return <hr key={index} />;
      case "figure": {
        const dark = darkImage(block.src);
        return (
          <figure className={`blog-figure${dark ? " blog-figure--themed" : ""}`} key={index}>
            {dark ? (
              <>
                <img className="blog-figure-light" src={resolveImage(block.src, base)} alt={block.alt} loading="lazy" />
                <img className="blog-figure-dark" src={resolveImage(dark, base)} alt={block.alt} loading="lazy" />
              </>
            ) : (
              <img src={resolveImage(block.src, base)} alt={block.alt} loading="lazy" />
            )}
            {block.caption && <figcaption>{inline(inlineTokens(block.caption), base)}</figcaption>}
          </figure>
        );
      }
      default: return <p key={index}>{inline(inlineTokens(block.text), base)}</p>;
    }
  });
}
