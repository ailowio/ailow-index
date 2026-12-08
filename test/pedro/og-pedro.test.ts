import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OG_PEDRO } from "../../src-pedro/config/site";

const raiz = join(import.meta.dirname, "..", "..");

// Imagem de preview do subdomínio: PNG 1200x630, auto-hospedada e leve (como a do apex, test/og.test.ts).
describe("imagem de preview do subdomínio (Open Graph)", () => {
  it("é um PNG 1200x630 em public-pedro/, com até 300 KB", () => {
    const p = join(raiz, "public-pedro", OG_PEDRO.caminho);
    expect(existsSync(p)).toBe(true);
    expect(statSync(p).size).toBeLessThanOrEqual(300 * 1024);
    const buf = readFileSync(p);
    expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect({ largura: buf.readUInt32BE(16), altura: buf.readUInt32BE(20) }).toEqual({ largura: 1200, altura: 630 });
    expect(OG_PEDRO).toMatchObject({ largura: 1200, altura: 630 });
  });
});
