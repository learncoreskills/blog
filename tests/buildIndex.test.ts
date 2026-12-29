import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  buildContentIndex,
  extractSummary,
  extractTitle,
  parseBlogFilename,
  publishedMarkdown,
  readPosts,
  validatePosts,
} from "../scripts/buildIndex.ts";

const words = (n: number): string => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

function article(opts: { lang?: string; reviewed?: boolean; grade?: string | null; extra?: string; n?: number } = {}): string {
  const grade = opts.grade === null ? "" : `grade: "${opts.grade ?? "G1–G2"}"\n`;
  const lang = opts.lang === undefined ? "" : `lang: ${opts.lang}\n`;
  return `---\ntitle: "An article"\nsummary: "A short summary."\nkind: article\n${lang}${grade}topics: [PV, NUM]\nreviewed: ${opts.reviewed ?? true}\nreviewedBy: "Owner"\nreviewedOn: 2026-10-20\n---\n\n${opts.extra ?? ""}${words(opts.n ?? 900)}\n`;
}

describe("parseBlogFilename", () => {
  it("parses a valid post filename", () => {
    expect(parseBlogFilename("2026-09-14-daily-practice.en.md")).toEqual({
      date: "2026-09-14",
      slug: "daily-practice",
      lang: "en",
    });
    expect(parseBlogFilename("2026-09-14-place-value.fr.md")?.lang).toBe("fr");
  });

  it("returns null for README.md, CLAUDE.md, language-less posts and non-markdown files", () => {
    expect(parseBlogFilename("README.md")).toBeNull();
    expect(parseBlogFilename("CLAUDE.md")).toBeNull();
    expect(parseBlogFilename("2026-09-14-no-language.md")).toBeNull();
    expect(parseBlogFilename("2026-09-14-not-a-post.en.txt")).toBeNull();
  });
});

describe("extractTitle", () => {
  it("returns the first '# Heading' line", () => {
    expect(extractTitle("# Day 1: kicking off\n\nBody.", "fallback")).toBe("Day 1: kicking off");
  });

  it("falls back when there is no heading", () => {
    expect(extractTitle("Just a paragraph.", "fallback-id")).toBe("fallback-id");
  });
});

describe("extractSummary", () => {
  it("returns the first paragraph after the title, collapsed to one line", () => {
    const markdown = `# Day 1: kicking off\n\nThis is the first\nparagraph, spanning lines.\n\nA second paragraph.`;
    expect(extractSummary(markdown)).toBe("This is the first paragraph, spanning lines.");
  });

  it("truncates long paragraphs at a word boundary with an ellipsis", () => {
    const summary = extractSummary(`# Title\n\n${"word ".repeat(60).trim()}`);
    expect(summary.endsWith("…")).toBe(true);
    expect(summary.length).toBeLessThanOrEqual(201);
  });

  it("returns an empty string when there is no paragraph after the title", () => {
    expect(extractSummary("# Title only")).toBe("");
  });
});

describe("index building and validation", () => {
  let dir: string;
  const put = (name: string, content: string): void => writeFileSync(join(dir, name), content);

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "lcs-blog-buildindex-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("emits language-qualified ids and the additive 058 fields for news", () => {
    put("2026-09-14-daily-practice.en.md", "---\nkind: news\nlang: en\nslug: daily-practice\n---\n\n# Day 3: a smarter daily practice\n\nToday we shipped the daily practice engine.\n");
    put("README.md", "# Blog\n\nInternal notes, not a post.\n");

    const { entries } = buildContentIndex(dir);

    expect(entries).toEqual([
      {
        id: "2026-09-14-daily-practice.en",
        date: "2026-09-14",
        title: "Day 3: a smarter daily practice",
        summary: "Today we shipped the daily practice engine.",
        contentUrl: "2026-09-14-daily-practice.en.md",
        slug: "daily-practice",
        lang: "en",
        kind: "news",
        topics: [],
        words: 13,
        reviewed: false,
      },
    ]);
  });

  it("indexes a reviewed article with grade, topics and words, and no problems", () => {
    put("2026-10-20-place-value.en.md", article({ lang: "en" }));
    const posts = readPosts(dir);
    expect(validatePosts(posts)).toEqual({ errors: [], warnings: [] });
    const [entry] = buildContentIndex(dir).entries;
    expect(entry).toMatchObject({ kind: "article", grade: "G1–G2", topics: ["PV", "NUM"], words: 900, reviewed: true });
  });

  it("holds an unreviewed article back from the index", () => {
    put("2026-10-20-place-value.en.md", article({ reviewed: false }));
    expect(buildContentIndex(dir).entries).toHaveLength(0);
  });

  it("excludes non-post files", () => {
    put("README.md", "# Blog\n\nNotes.\n");
    put("notes.txt", "not markdown");
    expect(buildContentIndex(dir).entries).toHaveLength(0);
  });

  it("rejects a front-matter lang that differs from the file name", () => {
    put("2026-10-20-place-value.en.md", article({ lang: "fr" }));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/lang "fr" differs/);
  });

  it("rejects a bad kind", () => {
    put("2026-10-20-x.en.md", article().replace("kind: article", "kind: essay"));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/kind must be/);
  });

  it("requires a grade on an article", () => {
    put("2026-10-20-place-value.en.md", article({ grade: null }));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/requires grade/);
  });

  it.each([
    [299, "error"],
    [300, "warning"],
    [799, "warning"],
    [800, "ok"],
  ])("word count %i is a %s", (n, outcome) => {
    put("2026-10-20-place-value.en.md", article({ n }));
    const { errors, warnings } = validatePosts(readPosts(dir));
    expect(errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok").toBe(outcome);
  });

  it("rejects placeholder text", () => {
    put("2026-10-20-place-value.en.md", article({ extra: "TODO write this. " }));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/placeholder/);
    put("2026-10-20-place-value.en.md", article({ extra: "Lorem ipsum dolor. " }));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/placeholder/);
  });

  it("requires reviewer details on a reviewed article", () => {
    put("2026-10-20-place-value.en.md", article().replace('reviewedBy: "Owner"\n', ""));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/reviewedBy/);
  });

  it("rejects a front-matter slug that differs from the file name", () => {
    put("2026-10-20-place-value.en.md", article().replace("kind: article", "kind: article\nslug: other"));
    expect(validatePosts(readPosts(dir)).errors.join()).toMatch(/slug "other"/);
  });

  it("accepts true counterparts and rejects same-language duplicates of a slug", () => {
    put("2026-10-20-place-value.en.md", article());
    put("2026-10-20-place-value.fr.md", article());
    expect(validatePosts(readPosts(dir)).errors).toEqual([]);
    put("2026-10-21-place-value.en.md", article());
    const result = validatePosts(readPosts(dir));
    expect(result.errors.join()).toMatch(/counterparts must differ in lang/);
  });

  it("rejects a duplicate id", () => {
    const post = readPosts(dir).length === 0 ? null : null;
    expect(post).toBeNull();
    put("2026-10-20-a.en.md", article());
    const [first] = readPosts(dir);
    expect(first).toBeDefined();
    expect(validatePosts([first!, first!]).errors.join()).toMatch(/duplicate id/);
  });

  it("adds a heading to a published article body that has none", () => {
    put("2026-10-20-place-value.en.md", article({ n: 5 }));
    const [post] = readPosts(dir);
    expect(publishedMarkdown(post!).startsWith("# An article\n\n")).toBe(true);
  });
});
