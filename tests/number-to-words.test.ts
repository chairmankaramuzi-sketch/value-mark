import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { numberToWords } from "@/lib/number-to-words";

describe("numberToWords legal currency converter", () => {
  it("formats multi-billion amounts in UGX correctly", () => {
    const result = numberToWords(3492200000, "UGX");
    assert.equal(
      result,
      "Three Billion, Four Hundred and Ninety-Two Million, Two Hundred Thousand Uganda Shillings Only",
    );
  });

  it("formats zero amount gracefully", () => {
    assert.equal(numberToWords(0, "UGX"), "Zero Uganda Shillings Only");
  });

  it("handles USD amounts", () => {
    const result = numberToWords(1500000, "USD");
    assert.equal(result, "One Million, Five Hundred Thousand United States Dollars Only");
  });
});
