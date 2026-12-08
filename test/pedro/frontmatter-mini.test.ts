import { describe, expect, it } from "vitest";
import { lerMd, lerYaml } from "./frontmatter-mini";

// O leitor é só de teste, mas dele depende a prova do conteúdo: ele mesmo é provado, e recusa o que não entende.
describe("leitor mínimo de frontmatter (apoio dos testes de conteúdo)", () => {
  it("lê escalares, listas inline, listas em bloco e itens-mapa", () => {
    const v = lerYaml(
      [
        'titulo: "Um: título, com vírgula"',
        "n: 5",
        "ligado: true",
        'tags: ["a", "b, c", d]',
        "provas:",
        '  - titulo: "x"',
        '    evidencia: "y"',
        '  - titulo: "z"',
        '    evidencia: "w"',
        "bullets:",
        '  - "um"',
        '  - "dois"',
        "ctas:",
        '  cv: "/cv"',
      ].join("\n"),
    );
    expect(v).toEqual({
      titulo: "Um: título, com vírgula",
      n: 5,
      ligado: true,
      tags: ["a", "b, c", "d"],
      provas: [
        { titulo: "x", evidencia: "y" },
        { titulo: "z", evidencia: "w" },
      ],
      bullets: ["um", "dois"],
      ctas: { cv: "/cv" },
    });
  });

  it("separa frontmatter e corpo", () => {
    const { dados, corpo } = lerMd('---\na: "1"\n---\n\nTexto\n\n## H\n');
    expect(dados).toEqual({ a: "1" });
    expect(corpo).toContain("## H");
  });

  it("canário: recusa o que está fora do subconjunto, em vez de ler errado", () => {
    expect(() => lerYaml("a: >\n  dobrado")).toThrow(/fora do subconjunto/);
    expect(() => lerYaml('a: "aberta')).toThrow();
    expect(() => lerYaml("a: 1\na: 2")).toThrow(/duplicada/);
    expect(() => lerMd("sem frontmatter")).toThrow(/frontmatter/);
  });
});
