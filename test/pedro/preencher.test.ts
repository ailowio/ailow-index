import { describe, expect, it } from "vitest";
import { hastPreencher, nosDoTexto } from "../../src-pedro/lib/hast-preencher";
import { contemPreencher, partes, textoPlano } from "../../src-pedro/lib/preencher";

// D-P07: `{{PREENCHER: ...}}` nunca renderiza cru; vira o selo "pendente" com a descrição no title.
describe("preencher: texto em partes", () => {
  it("texto sem marcador vira uma parte só", () => {
    expect(partes("Olá, mundo")).toEqual([{ tipo: "texto", texto: "Olá, mundo" }]);
  });

  it("separa o marcador do texto ao redor", () => {
    expect(partes("a {{PREENCHER: e-mail de contato}} b")).toEqual([
      { tipo: "texto", texto: "a " },
      { tipo: "pendente", descricao: "e-mail de contato" },
      { tipo: "texto", texto: " b" },
    ]);
  });

  it("aceita vários marcadores e marcador sem descrição", () => {
    expect(partes("{{PREENCHER: um}}{{PREENCHER}}")).toEqual([
      { tipo: "pendente", descricao: "um" },
      { tipo: "pendente", descricao: "informação a preencher" },
    ]);
  });

  it("texto vazio não gera partes", () => {
    expect(partes("")).toEqual([]);
  });

  it("detecta e remove o marcador no texto plano (title, meta, JSON-LD)", () => {
    expect(contemPreencher("x {{PREENCHER: y}}")).toBe(true);
    expect(contemPreencher("x")).toBe(false);
    expect(textoPlano("Nome {{PREENCHER: sobrenome}}")).toBe("Nome (pendente)");
    expect(textoPlano("sem marcador")).toBe("sem marcador");
  });
});

describe("hastPreencher: corpos em Markdown (plugin hast do Sätteri)", () => {
  it("troca o texto por span.pendente com title, sem sobrar o marcador", () => {
    const nos = nosDoTexto("antes {{PREENCHER: número do resultado}} depois");
    expect(nos).toEqual([
      { type: "text", value: "antes " },
      {
        type: "element",
        tagName: "span",
        properties: { className: ["pendente"], title: "número do resultado" },
        children: [{ type: "text", value: "pendente" }],
      },
      { type: "text", value: " depois" },
    ]);
    expect(JSON.stringify(nos)).not.toContain("{{PREENCHER");
  });

  it("texto sem marcador não é substituído", () => {
    expect(nosDoTexto("tudo certo")).toBeNull();
  });

  it("no processador Sätteri de verdade, o Markdown sai com o selo e sem o marcador", async () => {
    const { createSatteriMarkdownProcessor } = await import("@astrojs/markdown-satteri");
    const r = await createSatteriMarkdownProcessor({ hastPlugins: [hastPreencher] });
    const { code } = await r.render("Resultado: {{PREENCHER: número com fonte}} em produção.\n\n- item {{PREENCHER: outro}}\n");
    expect(code).toContain('<span class="pendente" title="número com fonte">pendente</span>');
    expect(code).toContain('<span class="pendente" title="outro">pendente</span>');
    expect(code).not.toContain("{{PREENCHER");
    // Canário: sem o plugin o marcador sairia cru, então a asserção acima mede o plugin.
    const sem = await (await createSatteriMarkdownProcessor({})).render("x {{PREENCHER: y}}");
    expect(sem.code).toContain("{{PREENCHER");
  });

  it("o visitante `text` chama replaceNode só quando há marcador", () => {
    const chamadas: unknown[][] = [];
    const ctx = { replaceNode: (...a: unknown[]) => chamadas.push(a) };
    hastPreencher.text({ value: "sem marcador" }, ctx);
    expect(chamadas).toHaveLength(0);
    const no = { value: "x {{PREENCHER: y}}" };
    hastPreencher.text(no, ctx);
    expect(chamadas).toHaveLength(1);
    expect(chamadas[0]?.[0]).toBe(no);
  });
});
