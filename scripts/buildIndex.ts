/**
 * Publish-time index generator (029-independent-deployment T043/T044, Decision 6: relocate, don't
 * reimplement). Walks this repo's own `*.md` posts, computes each one's id/date/title/summary the
 * same way `app/apps/web/src/content/{parseBlogFilename,extractTitle,extractSummary}.ts` used to
 * at framework build time, and emits a `ContentIndex` (contracts/content-index-contract.md §1) at
 * `dist/index.json`, alongside a copy of each post's raw markdown so `contentUrl` resolves once
 * this `dist/` is published to `distrib/blog/` (ci-cd.yml).
 *
 * Run as: node --experimental-strip-types scripts/buildIndex.ts
 * Reads: every `<date>-<slug>.<lang>.md` file at this repo's root.
 * Writes: dist/index.json, dist/<post-id>.md (published posts only: news, and reviewed articles).
 * Fails (exit 1) on the data-model.md validation rules; unreviewed articles are held back.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parseFrontMatter, type FrontMatterValue } from "./frontMatter.ts";
import { readableWordCount } from "./readableWords.ts";

const rootDir = fileURLToPath(new URL("..", import.meta.url));

/** `<date>-<slug>.<lang>.md` (058-adsense-compliance, contracts/article-and-index.md §1). Never
 *  throws — non-post files (README.md, CLAUDE.md, ...) simply return null. */
const BLOG_FILENAME_PATTERN = /^(\d{4}-\d{2}-\d{2})-(.+)\.(en|fr)\.md$/;

export function parseBlogFilename(filename: string): { date: string; slug: string; lang: Lang } | null {
  const match = BLOG_FILENAME_PATTERN.exec(filename);
  const date = match?.[1];
  const slug = match?.[2];
  const lang = match?.[3];
  if (date === undefined || slug === undefined || (lang !== "en" && lang !== "fr")) {
    return null;
  }
  return { date, slug, lang };
}

/** Ported unchanged from app/apps/web/src/content/extractTitle.ts (Decision 6). */
export function extractTitle(markdown: string, fallback: string): string {
  const match = /^#\s+(.+)$/m.exec(markdown);
  return match?.[1]?.trim() ?? fallback;
}

const MAX_SUMMARY_LENGTH = 200;

/** Ported unchanged from app/apps/web/src/content/extractSummary.ts (Decision 6). */
export function extractSummary(markdown: string): string {
  const withoutTitle = markdown.replace(/^#\s+.+$/m, "");
  const firstParagraph = withoutTitle
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block.length > 0);

  if (firstParagraph === undefined) {
    return "";
  }

  const collapsed = firstParagraph.replace(/\s+/g, " ").trim();
  if (collapsed.length <= MAX_SUMMARY_LENGTH) {
    return collapsed;
  }

  const truncated = collapsed.slice(0, MAX_SUMMARY_LENGTH);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${truncated.slice(0, lastSpace > 0 ? lastSpace : MAX_SUMMARY_LENGTH)}…`;
}

export type Lang = "en" | "fr";
export type Kind = "article" | "news";

/** One post as read from disk, before validation or visibility filtering. */
export interface Post {
  filename: string;
  /** `<date>-<slug>.<lang>` */
  id: string;
  date: string;
  slug: string;
  lang: Lang;
  kind: Kind;
  title: string;
  summary: string;
  grade?: string;
  topics: string[];
  words: number;
  reviewed: boolean;
  reviewedBy?: string;
  reviewedOn?: string;
  /** Body without front-matter. */
  body: string;
  /** Raw field values, kept so validation can report a bad one instead of silently coercing it. */
  rawLang: string;
  rawKind: string;
  declaredSlug?: string;
}

export interface ContentEntry {
  id: string;
  date?: string;
  title: string;
  summary?: string;
  contentUrl: string;
  slug: string;
  lang: Lang;
  kind: Kind;
  grade?: string;
  topics: string[];
  words: number;
  reviewed: boolean;
}

export interface ContentIndex {
  entries: ContentEntry[];
  generatedAt: string;
}

const MIN_ARTICLE_WORDS = 800;
const WARN_ARTICLE_WORDS = 300;
const PLACEHOLDER_PATTERN = /\bTODO\b|lorem ipsum|\[…\]|\[\.\.\.\]/i;

function asString(value: FrontMatterValue | undefined): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/** Reads every `<date>-<slug>.<lang>.md` post in `postsDir` (README.md/CLAUDE.md/... are skipped
 *  by `parseBlogFilename`'s null return). Never throws on malformed content: problems are reported
 *  by `validatePosts` so a whole run lists every issue at once. */
export function readPosts(postsDir: string): Post[] {
  const posts: Post[] = [];
  for (const filename of readdirSync(postsDir).sort()) {
    const parsed = parseBlogFilename(filename);
    if (parsed === null) continue;
    const { data, body } = parseFrontMatter(readFileSync(resolve(postsDir, filename), "utf-8"));
    const rawLang = asString(data.lang) ?? parsed.lang;
    const rawKind = asString(data.kind) ?? "article";
    const topics = Array.isArray(data.topics) ? data.topics : [];
    const grade = asString(data.grade);
    const reviewedBy = asString(data.reviewedBy);
    const reviewedOn = asString(data.reviewedOn);
    const declaredSlug = asString(data.slug);
    posts.push({
      filename,
      id: `${parsed.date}-${parsed.slug}.${parsed.lang}`,
      date: parsed.date,
      slug: parsed.slug,
      lang: parsed.lang,
      kind: rawKind === "news" ? "news" : "article",
      title: asString(data.title) ?? extractTitle(body, parsed.slug),
      summary: asString(data.summary) ?? extractSummary(body),
      ...(grade !== undefined ? { grade } : {}),
      topics,
      words: readableWordCount(body),
      reviewed: data.reviewed === true,
      ...(reviewedBy !== undefined ? { reviewedBy } : {}),
      ...(reviewedOn !== undefined ? { reviewedOn } : {}),
      body,
      rawLang,
      rawKind,
      ...(declaredSlug !== undefined ? { declaredSlug } : {}),
    });
  }
  return posts;
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

/** data-model.md "Validation (index builder)": every rule fails the build except the 300-799 word
 *  band, which warns. Applies to drafts too, so problems surface before the owner reviews. */
export function validatePosts(posts: Post[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();

  for (const post of posts) {
    const where = post.filename;
    if (ids.has(post.id)) errors.push(`${where}: duplicate id "${post.id}"`);
    ids.add(post.id);
    if (post.rawLang !== post.lang) {
      errors.push(`${where}: front-matter lang "${post.rawLang}" differs from file name language "${post.lang}"`);
    }
    if (post.rawKind !== "article" && post.rawKind !== "news") {
      errors.push(`${where}: kind must be "article" or "news" (got "${post.rawKind}")`);
    }
    if (post.declaredSlug !== undefined && post.declaredSlug !== post.slug) {
      errors.push(`${where}: front-matter slug "${post.declaredSlug}" differs from file name slug "${post.slug}"`);
    }
    if (post.kind !== "article") continue;

    if (post.grade === undefined) errors.push(`${where}: article requires grade`);
    if (post.title.length === 0) errors.push(`${where}: article requires title`);
    if (post.summary.length === 0) errors.push(`${where}: article requires summary`);
    if (post.words < WARN_ARTICLE_WORDS) errors.push(`${where}: ${post.words} words (< ${WARN_ARTICLE_WORDS})`);
    else if (post.words < MIN_ARTICLE_WORDS) warnings.push(`${where}: ${post.words} words (target >= ${MIN_ARTICLE_WORDS})`);
    if (PLACEHOLDER_PATTERN.test(post.body) || PLACEHOLDER_PATTERN.test(post.title) || PLACEHOLDER_PATTERN.test(post.summary)) {
      errors.push(`${where}: contains a placeholder marker (TODO / lorem / ellipsis in brackets)`);
    }
    if (post.reviewed && (post.reviewedBy === undefined || post.reviewedOn === undefined)) {
      errors.push(`${where}: reviewed article needs reviewedBy and reviewedOn`);
    }
  }

  const bySlug = new Map<string, Post[]>();
  for (const post of posts) {
    if (post.kind !== "article") continue;
    bySlug.set(post.slug, [...(bySlug.get(post.slug) ?? []), post]);
  }
  for (const [slug, group] of bySlug) {
    const langs = new Set(group.map((post) => post.lang));
    if (langs.size !== group.length) errors.push(`slug "${slug}": counterparts must differ in lang`);
  }
  return { errors, warnings };
}

/** A post is published (indexed, copied, sitemapped) when it is project news or a reviewed article. */
export function isPublished(post: Post): boolean {
  return post.kind === "news" || post.reviewed;
}

function toEntry(post: Post): ContentEntry {
  return {
    id: post.id,
    date: post.date,
    title: post.title,
    summary: post.summary,
    contentUrl: `${post.id}.md`,
    slug: post.slug,
    lang: post.lang,
    kind: post.kind,
    ...(post.grade !== undefined ? { grade: post.grade } : {}),
    topics: post.topics,
    words: post.words,
    reviewed: post.reviewed,
  };
}

/** `ContentIndex` of the published posts (contracts/content-index-contract.md §1, plus the 058
 *  additive fields). No ordering guarantee is made here (§2 - the framework sorts client-side). */
export function buildContentIndex(postsDir: string): ContentIndex {
  return {
    entries: readPosts(postsDir).filter(isPublished).map(toEntry),
    generatedAt: new Date().toISOString(),
  };
}

/** The markdown served at `contentUrl`: the body, with a `# title` heading added when the body has
 *  none (articles carry their title in front-matter, not in the body). */
export function publishedMarkdown(post: Post): string {
  return /^#\s+/m.test(post.body) ? post.body : `# ${post.title}\n\n${post.body}`;
}

/* v8 ignore start -- CLI entry point; the logic it calls is unit-tested above. */
function main(): void {
  const posts = readPosts(rootDir);
  const { errors, warnings } = validatePosts(posts);
  for (const warning of warnings) console.warn(`warning: ${warning}`);
  if (errors.length > 0) {
    for (const error of errors) console.error(`error: ${error}`);
    console.error(`FAIL: ${errors.length} validation error(s)`);
    process.exit(1);
  }

  const outDir = resolve(rootDir, "dist");
  // Start clean so posts removed from the repo are not republished from a stale dist/.
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  // Post illustrations live in images/ and are served from /blog/images/ next to the posts.
  const imagesDir = resolve(rootDir, "images");
  if (existsSync(imagesDir)) cpSync(imagesDir, resolve(outDir, "images"), { recursive: true });
  const published = posts.filter(isPublished);
  const index: ContentIndex = {
    entries: published.map(toEntry),
    generatedAt: new Date().toISOString(),
  };
  writeFileSync(resolve(outDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
  for (const post of published) {
    writeFileSync(resolve(outDir, `${post.id}.md`), publishedMarkdown(post));
  }

  const drafts = posts.length - published.length;
  console.log(`Wrote ${outDir}/index.json (${published.length} post(s), ${drafts} unreviewed draft(s) held back)`);
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
/* v8 ignore stop */
