import { describe, expect, it } from "vitest";
import { esquemaPR } from "../../src/changelog/esquemas";
import { canonicalDe, publicaveis, visiveisEm } from "../../src/changelog/regras";
import { pr } from "../changelog/fabrica";

const base = {
  numero: 1,
  titulo: "chore(infra): VPS contratada",
  data: "2025-02",
  estado: "merged",
  ferramentas: [],
  soft_skills: [],
  prova: { privada: "e-mail de pagamento do provedor, 17/02/2025" },
  verificacao: "confirmado",
};

describe("visibilidade no frontmatter (D-P03)", () => {
  it.each([["ailow"], ["pedro"], ["ailow", "pedro"]])("aceita %j", (...v) => {
    expect(esquemaPR.safeParse({ ...base, visibilidade: v }).success).toBe(true);
  });

  it("recusa valor desconhecido", () => {
    expect(esquemaPR.safeParse({ ...base, visibilidade: ["outro"] }).success).toBe(false);
  });

  it("recusa lista vazia", () => {
    expect(esquemaPR.safeParse({ ...base, visibilidade: [] }).success).toBe(false);
  });

  it("sem o campo, o default é Ailow e Pedro", () => {
    const r = esquemaPR.parse(base);
    expect(r.visibilidade).toEqual(["ailow", "pedro"]);
  });

  it("canonical é opcional e só aceita ailow ou pedro", () => {
    expect(esquemaPR.parse(base).canonical).toBeUndefined();
    expect(esquemaPR.safeParse({ ...base, canonical: "pedro" }).success).toBe(true);
    expect(esquemaPR.safeParse({ ...base, canonical: "outro" }).success).toBe(false);
  });
});

describe("canonicalDe", () => {
  it("sem canonical: ailow se visível na Ailow, senão pedro", () => {
    expect(canonicalDe(pr({ visibilidade: ["ailow", "pedro"] }))).toBe("ailow");
    expect(canonicalDe(pr({ visibilidade: ["ailow"] }))).toBe("ailow");
    expect(canonicalDe(pr({ visibilidade: ["pedro"] }))).toBe("pedro");
    expect(canonicalDe(pr())).toBe("ailow");
  });

  it("canonical explícito vence o derivado", () => {
    expect(canonicalDe(pr({ visibilidade: ["ailow", "pedro"], canonical: "pedro" }))).toBe("pedro");
  });
});

describe("visiveisEm", () => {
  const ambas = pr({ numero: 10, visibilidade: ["ailow", "pedro"] });
  const soAilow = pr({ numero: 11, visibilidade: ["ailow"] });
  const soPedro = pr({ numero: 12, visibilidade: ["pedro"] });
  const semCampo = pr({ numero: 13 });
  const todas = [ambas, soAilow, soPedro, semCampo];

  it("filtra por ailow", () => {
    expect(visiveisEm(todas, "ailow").map((e) => e.numero)).toEqual([10, 11, 13]);
  });

  it("filtra por pedro", () => {
    expect(visiveisEm(todas, "pedro").map((e) => e.numero)).toEqual([10, 12, 13]);
  });

  it("canário: entrada só do Pedro some do feed da Ailow", () => {
    const feedAilow = publicaveis(visiveisEm(todas, "ailow"));
    expect(feedAilow.map((e) => e.id)).not.toContain(soPedro.id);
    expect(feedAilow).toHaveLength(3);
  });
});
