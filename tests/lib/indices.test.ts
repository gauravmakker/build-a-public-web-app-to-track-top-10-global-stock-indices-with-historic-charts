import { describe, expect, it } from "vitest";
import { INDEX_DEFINITIONS } from "../../src/lib/indices";

const expectedSymbols = [
  "^GSPC",
  "^DJI",
  "^IXIC",
  "^FTSE",
  "^GDAXI",
  "^FCHI",
  "^N225",
  "^HSI",
  "000001.SS",
  "^BSESN"
];

describe("INDEX_DEFINITIONS", () => {
  it("exports exactly 10 unique tracked indices", () => {
    expect(INDEX_DEFINITIONS).toHaveLength(10);
    expect(INDEX_DEFINITIONS.map((definition) => definition.symbol)).toEqual(expectedSymbols);
    expect(new Set(INDEX_DEFINITIONS.map((definition) => definition.symbol)).size).toBe(10);
  });

  it("includes display metadata for every tracked index", () => {
    for (const definition of INDEX_DEFINITIONS) {
      expect(definition.name).toEqual(expect.any(String));
      expect(definition.shortName).toEqual(expect.any(String));
      expect(definition.region).toEqual(expect.any(String));
      expect(definition.currency).toMatch(/^[A-Z]{3}$/);
      expect(definition.exchange.length).toBeGreaterThan(0);
    }
  });
});
