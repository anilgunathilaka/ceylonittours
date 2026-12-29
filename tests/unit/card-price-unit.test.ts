import { describe, expect, it } from "vitest";
import { cardPriceUnit } from "@/lib/products/pricing";

const group = { pricingMode: "per_group" };
const person = { pricingMode: "per_person" };

describe("card price unit", () => {
  it("says group only when every option is priced per group", () => {
    expect(cardPriceUnit([group])).toBe("group");
    expect(cardPriceUnit([group, group])).toBe("group");
    expect(cardPriceUnit([group, person])).toBe("person");
    expect(cardPriceUnit([person])).toBe("person");
  });

  it("falls back to person for tours without booking options", () => {
    expect(cardPriceUnit([])).toBe("person");
  });
});
