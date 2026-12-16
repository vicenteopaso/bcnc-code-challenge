import { describe, expect, it } from "vitest";
import { normalizeSpaces } from "./text";

// REQ-0008-06
describe("normalizeSpaces", () => {
  it("replaces non-breaking and narrow non-breaking spaces with normal spaces", () => {
    expect(normalizeSpaces("EPIC Radio is back")).toBe("EPIC Radio is back");
  });

  it("leaves normal text, newlines and the empty string alone", () => {
    expect(normalizeSpaces("a b\nc")).toBe("a b\nc");
    expect(normalizeSpaces("")).toBe("");
  });
});
