import { describe, expect, it } from "vitest";

import { estimateLine, isZero, plain, sum } from "@/lib/decimal";
import { money, optionalPercent, quantity } from "@/lib/fields";

describe("estimates", () => {
  it("match the example of the design document", () => {
    expect(estimateLine({ quantity: "80", price: "380", rate: "18" }))
      .toEqual({ net: "30400.00", tax: "5472.00", total: "35872.00" });
    expect(estimateLine({ quantity: "90", price: "380", rate: "18" })?.total).toBe("40356.00");
  });

  it("round half up, where floating point goes wrong", () => {
    expect(estimateLine({ quantity: "1", price: "1.005", rate: "0" })?.net).toBe("1.01");
    expect(estimateLine({ quantity: "0.125", price: "0.36", rate: "18" }))
      .toEqual({ net: "0.05", tax: "0.01", total: "0.06" });
    expect(sum(["0.10", "0.20", "999999999999999.99"])).toBe("1000000000000000.29");
  });

  it("take off the discount before GST, and wait for complete lines", () => {
    expect(estimateLine({ quantity: "10", price: "100", rate: "18", discount: "50" }))
      .toEqual({ net: "950.00", tax: "171.00", total: "1121.00" });
    expect(estimateLine({ quantity: "", price: "100", rate: "18" })).toBeNull();
    expect(estimateLine({ quantity: "1", price: "10", rate: "18", discount: "50" })).toBeNull();
  });

  it("show quantities without useless zeros", () => {
    expect([plain("80.000"), plain("2.500"), plain("100"), plain("0.00")])
      .toEqual(["80", "2.5", "100", "0"]);
    expect(isZero("0.000")).toBe(true);
  });
});

describe("amounts in a form", () => {
  it("stay text", () => {
    expect(money.parse("12,34,567.50")).toBe("1234567.50");
    expect(quantity.parse(" 2.125 ")).toBe("2.125");
    expect(optionalPercent.parse("")).toBeNull();
  });

  it("are refused when they are not exact or not a number", () => {
    for (const wrong of ["", "1.234", "-5", "1e5", "abc"]) {
      expect(money.safeParse(wrong).success, wrong).toBe(false);
    }
  });
});
