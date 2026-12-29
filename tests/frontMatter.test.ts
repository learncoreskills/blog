import { describe, expect, it } from "vitest";

import { parseFrontMatter } from "../scripts/frontMatter.ts";

describe("parseFrontMatter", () => {
  it("parses strings, booleans, lists and returns the body", () => {
    const { data, body } = parseFrontMatter(
      '---\ntitle: "Why: it works"\nreviewed: true\ndraft: false\ntopics: [PV, "NUM"]\nlang: fr\n---\n\nBody text.\n',
    );
    expect(data).toEqual({ title: "Why: it works", reviewed: true, draft: false, topics: ["PV", "NUM"], lang: "fr" });
    expect(body).toBe("Body text.\n");
  });

  it("returns the whole text as the body when there is no front-matter", () => {
    expect(parseFrontMatter("# Title\n\nText.")).toEqual({ data: {}, body: "# Title\n\nText." });
  });

  it("handles CRLF line endings and ignores comments and blank values", () => {
    const { data } = parseFrontMatter("---\r\n# comment\r\nkind: news\r\n---\r\nBody");
    expect(data).toEqual({ kind: "news" });
  });
});
