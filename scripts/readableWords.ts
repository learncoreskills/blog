/**
 * Readable-word count of a markdown body (058-adsense-compliance, contracts/ad-eligibility.md §1).
 * KEEP IDENTICAL to app/apps/web/src/ads/readableWords.ts — both repos test the same case table
 * (tests/readableWords.test.ts here, src/ads/readableWords.test.ts there) so they cannot drift.
 */
export function readableWordCount(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "")
    .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/gm, "")
    .replace(/^[ \t]*>+[ \t]?/gm, "")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[*_~|]+/g, " ");
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}
