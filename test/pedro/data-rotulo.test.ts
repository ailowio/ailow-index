import { describe, expect, it } from "vitest";
import { anoDe, rotuloCompleto, rotuloSemAno } from "../../src-pedro/lib/data-rotulo";

describe("rótulos de data da trajetória e da mídia", () => {
  it("ano, mês e dia em PT e EN", () => {
    expect(anoDe("2025-09-05")).toBe("2025");
    expect(rotuloCompleto("2014", "pt")).toBe("2014");
    expect(rotuloCompleto("2015-05", "pt")).toBe("mai/2015");
    expect(rotuloCompleto("2015-05", "en")).toBe("May 2015");
    expect(rotuloCompleto("2025-09-05", "pt")).toBe("05/09/2025");
    expect(rotuloCompleto("2025-09-05", "en")).toBe("Sep 5, 2025");
    expect(rotuloSemAno("2014", "pt")).toBe("");
    expect(rotuloSemAno("2026-02", "en")).toBe("Feb");
  });
});
