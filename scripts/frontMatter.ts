/** Minimal front-matter reader for the blog's own articles (058-adsense-compliance,
 *  contracts/article-and-index.md §1). Supports `key: value` lines with quoted/bare strings,
 *  booleans and `[a, b]` lists — nothing else is needed, so no YAML dependency. */
export type FrontMatterValue = string | boolean | string[];

export interface ParsedMarkdown {
  data: Record<string, FrontMatterValue>;
  body: string;
}

function parseValue(raw: string): FrontMatterValue {
  const value = raw.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value.startsWith("[") && value.endsWith("]")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((item) => unquote(item.trim()))
      .filter((item) => item.length > 0);
  }
  return unquote(value);
}

function unquote(value: string): string {
  if (value.length >= 2 && (value.startsWith('"') || value.startsWith("'")) && value.endsWith(value[0] as string)) {
    return value.slice(1, -1);
  }
  return value;
}

export function parseFrontMatter(source: string): ParsedMarkdown {
  const normalized = source.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (match === null) return { data: {}, body: normalized };
  const data: Record<string, FrontMatterValue> = {};
  for (const line of (match[1] as string).split("\n")) {
    const colon = line.indexOf(":");
    if (colon <= 0 || line.trimStart().startsWith("#")) continue;
    data[line.slice(0, colon).trim()] = parseValue(line.slice(colon + 1));
  }
  return { data, body: normalized.slice(match[0].length).replace(/^\n+/, "") };
}
