import { load as parseYaml } from "js-yaml";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import { tex } from "@mdit/plugin-tex";
import footnote from "markdown-it-footnote";
import container from "markdown-it-container";
import temml from "temml";
import { readFileSync } from "node:fs";

// LaTeX-style blocks available in posts: "::: theorem Optional name" ... ":::"
const NUMBERED = ["theorem", "lemma", "corollary", "proposition", "claim", "definition"];
const UNNUMBERED = ["remark", "proof"];

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const joinNames = (a) =>
  a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;

function addMath(md) {
  const render = (source, displayMode) => {
    // Re-read per formula so macro edits show up in the live preview.
    const macros = parseYaml(readFileSync("src/_data/macros.yaml", "utf8")) ?? {};
    return temml.renderToString(source, { displayMode, macros, throwOnError: true });
  };
  md.use(tex, { delimiters: "all", render });
}

// Keep LaTeX dashes, but not the typographer's (c) -> © and (r) -> ®, which would hit "case (c)".
function addDashes(md) {
  md.core.ruler.at("replacements", (state) => {
    for (const block of state.tokens)
      for (const token of block.children ?? [])
        if (token.type === "text")
          token.content = token.content.replace(/---/g, "—").replace(/--/g, "–").replace(/\.\.\./g, "…");
  });
}

function addTheorems(md) {
  md.core.ruler.push("number_theorems", (state) => {
    let n = 0;
    for (const token of state.tokens) {
      const name = token.type.match(/^container_(\w+)_open$/)?.[1];
      if (NUMBERED.includes(name)) token.meta = { number: ++n };
    }
  });
  for (const name of [...NUMBERED, ...UNNUMBERED]) {
    md.use(container, name, {
      render(tokens, i) {
        const token = tokens[i];
        if (token.nesting !== 1) return "</div>\n";
        const note = token.info.trim().slice(name.length).trim();
        let head = name[0].toUpperCase() + name.slice(1);
        if (token.meta?.number) head += ` ${token.meta.number}`;
        if (note) {
          const html = md.renderInline(note, {});
          head += name === "proof" ? ` ${html}` : ` <span class="env-note">(${html})</span>`;
        }
        return `<div class="env env-${name}"><p class="env-head">${head}.</p>\n`;
      },
    });
  }
}

export default function (config) {
  config.addDataExtension("yaml", (text) => parseYaml(text));

  config.addPassthroughCopy({ "src/assets": "assets", CNAME: "CNAME" });
  config.addPassthroughCopy({
    "node_modules/temml/dist/Temml-Libertinus.css": "assets/math/Temml-Libertinus.css",
    "node_modules/temml/dist/Temml.woff2": "assets/math/Temml.woff2",
  });

  config.amendLibrary("md", (md) => {
    md.set({ typographer: true });
    md.use(footnote);
    addDashes(md);
    addMath(md);
    addTheorems(md);
  });

  // Posts marked "draft: true" appear in the local preview but are never published.
  config.addPreprocessor("drafts", "md", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  config.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: "Liyan Chen",
      subtitle: "Blog posts by Liyan Chen",
      base: "https://chen.liyan.site/",
      author: { name: "Liyan Chen" },
    },
  });

  const date = (d, options) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(d);
  config.addFilter("longDate", (d) => date(d, { year: "numeric", month: "long", day: "numeric" }));
  config.addFilter("shortDate", (d) => date(d, { year: "numeric", month: "short", day: "numeric" }));
  config.addFilter("monthYear", (d) => date(d, { year: "numeric", month: "long" }));
  config.addFilter("isoDate", (d) => d.toISOString().slice(0, 10));
  config.addFilter("newest", (list, n) => [...(list ?? [])].reverse().slice(0, n));
  config.addFilter("linkPeople", (names, people) =>
    joinNames(
      names.map((name) => {
        const text = escapeHtml(name).replace(/ /g, "&nbsp;");
        return people[name] ? `<a href="${escapeHtml(people[name])}">${text}</a>` : text;
      }),
    ),
  );
  // Spell the address in character codes so simple scrapers miss it.
  config.addFilter("obscure", (s) => [...s].map((c) => `&#${c.codePointAt(0)};`).join(""));

  config.addGlobalData("builtOn", () => new Date());

  return {
    dir: { input: "src", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: false, // so {{ and {% in LaTeX are left alone
  };
}
