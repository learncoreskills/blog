import { describe, expect, it } from "vitest";

import { readableWordCount } from "../scripts/readableWords.ts";

const n = (count: number): string => Array.from({ length: count }, (_, i) => `w${i}`).join(" ");

/** Same table as app/apps/web/src/ads/readableWords.test.ts — the two copies must agree. */
describe("readableWordCount (parity table)", () => {
  it("counts 299 as 299 and 300 as 300", () => {
    expect(readableWordCount(n(299))).toBe(299);
    expect(readableWordCount(n(300))).toBe(300);
  });

  it("does not split on the letter s", () => {
    expect(readableWordCount("moss glass assess")).toBe(3);
  });

  it("counts French accented text", () => {
    expect(readableWordCount("Les élèves comptent à l'école très vite")).toBe(7);
  });

  it("counts a 400-word code block as 0", () => {
    expect(readableWordCount(`\`\`\`\n${n(400)}\n\`\`\``)).toBe(0);
  });

  it("counts only link text, not 40 link targets", () => {
    const links = Array.from({ length: 40 }, (_, i) => `- https://example.com/page/${i}`).join("\n");
    expect(readableWordCount(`${links}\n\none two three four five`)).toBe(5);
    expect(readableWordCount("[read the guide](https://example.com/very/long/path)")).toBe(3);
  });

  it("returns 0 for an empty string and for punctuation only", () => {
    expect(readableWordCount("")).toBe(0);
    expect(readableWordCount("# ** --- ***")).toBe(0);
  });

  it("ignores heading and list markers and HTML tags", () => {
    expect(readableWordCount("## Title here\n\n- first item\n1. second item\n<b>bold</b> text")).toBe(8);
  });
});
