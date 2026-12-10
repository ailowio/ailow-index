import { describe, expect, it } from "vitest";
import { GRUPOS_STACK, esquemaEvidencias, esquemaStack } from "../../src-pedro/conteudo/esquemas";
import { provaDe } from "../../src-pedro/lib/evidencias";
import { entradasDoFeed, lerArquivo, lerJson, lerTexto } from "./conteudo-fs";

/**
 * Rodada 3, S2b (Q19, Q21, Q22, Q27): a stack tem de 3 itens por grupo e 5 no front-end, PT e EN com os mesmos itens,
 * toda prova resolve (feed confirmado e visível no diário, URL pública ou dado), os 3 cases técnicos estão
 * datados de 10/12/2026 e a trajetória traz o marco de 09/12/2026. Cada verificação tem um canário (L-0006).
 */
const pt = esquemaStack.parse(lerJson("stack.pt.json"));
const en = esquemaStack.parse(lerJson("stack.en.json"));
const evidencias = esquemaEvidencias.parse(lerJson("evidence.json"));
const porId = new Map(evidencias.map((e) => [e.id, e]));
const visiveis = new Set(
  entradasDoFeed()
    .filter((e) => e.verificacao === "confirmado" && e.visibilidade.includes("pedro"))
    .map((e) => e.numero),
);

const contarPorGrupo = (itens: typeof pt, grupos: readonly string[]) => grupos.map((g) => itens.filter((i) => i.grupo === g).length);
const problemasDeProva = (itens: typeof pt): string[] =>
  itens.flatMap((i) => {
    const e = porId.get(i.evidencia);
    if (!e) return [`${i.nome}: evidência inexistente ${i.evidencia}`];
    const p = provaDe(e.prova, visiveis);
    return p.tipo === "feed" && !p.href ? [`${i.nome}: ${e.prova} não está visível no diário`] : [];
  });

describe("stack da rodada 3", () => {
  it("front-end com pelo menos 5 itens e todos os grupos com pelo menos 3", () => {
    const porGrupoPt = contarPorGrupo(pt, GRUPOS_STACK.pt);
    expect(porGrupoPt[GRUPOS_STACK.pt.indexOf("Front-end")]).toBeGreaterThanOrEqual(5);
    for (const n of porGrupoPt) expect(n).toBeGreaterThanOrEqual(3);
  });

  it("PT e EN têm os mesmos itens (nível, evidência e grupo por posição) e a mesma contagem por grupo", () => {
    expect(en).toHaveLength(pt.length);
    expect(contarPorGrupo(en, GRUPOS_STACK.en)).toEqual(contarPorGrupo(pt, GRUPOS_STACK.pt));
    pt.forEach((p, i) => {
      expect(en[i]?.evidencia, p.nome).toBe(p.evidencia);
      expect(en[i]?.nivel, p.nome).toBe(p.nivel);
    });
    expect(new Set(pt.map((p) => p.evidencia)).size).toBeGreaterThanOrEqual(15);
  });

  it("toda prova resolve: evidência existente e, se for feed, confirmada e visível no diário", () => {
    expect(problemasDeProva(pt)).toEqual([]);
    expect(problemasDeProva(en)).toEqual([]);
  });

  it("canário: evidência inexistente e feed fora do diário reprovam", () => {
    const base = pt[0] as (typeof pt)[number];
    expect(problemasDeProva([{ ...base, evidencia: "nao-existe" }]).join()).toMatch(/inexistente/);
    const fantasma = { id: "x", prova: "feed:#9999" };
    expect(provaDe(fantasma.prova, visiveis).href).toBeUndefined();
  });

  it("Outline e JAC entram na stack como sites entregues; o Tiozão do Thai fica fora", () => {
    const tudo = `${lerTexto("stack.pt.json")} ${lerTexto("stack.en.json")}`;
    expect(tudo).toContain("Outline");
    expect(tudo).toContain("JAC");
    expect(tudo).not.toMatch(/Tio[zs]ão|Thai/i);
  });
});

describe("cases técnicos e trajetória de 10/12/2026", () => {
  for (const slug of ["sgi-financeiro-nfe-conciliacao", "ailow-cloud-saas", "pulse-iot-industrial"]) {
    it(`${slug}: PT e EN datados de 10/12/2026`, () => {
      expect(lerArquivo(`cases/${slug}.pt.md`).corpo).toContain("**Atualizado em 10/12/2026.**");
      expect(lerArquivo(`cases/${slug}.en.md`).corpo).toContain("**Updated on Dec 10, 2026.**");
      expect(lerArquivo(`cases/${slug}.pt.md`).dados.periodo).toMatch(/dez\/2026$/);
    });
  }

  it("marco de 09/12/2026 (implantação do Cloud) em PT e EN, com a mesma prova", () => {
    const marcos = (rel: string) => lerArquivo(rel).dados.marcos as Array<Record<string, string>>;
    const m = (rel: string) => marcos(rel).find((x) => x.data === "2026-12-09");
    for (const rel of ["trajetoria.pt.md", "trajetoria.en.md"]) {
      expect(m(rel)?.evidencia, rel).toBe("cloud-implantacao-loja-piloto");
      expect(m(rel)?.prova, rel).toBe("feed:#108");
    }
    expect(m("trajetoria.pt.md")?.texto).toContain("Marcant");
  });

  it("canário: sem o marco, a busca não acha nada", () => {
    expect((lerArquivo("trajetoria.pt.md").dados.marcos as Array<Record<string, string>>).find((x) => x.data === "2099-01-01")).toBeUndefined();
  });
});
