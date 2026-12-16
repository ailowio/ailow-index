import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  GRUPOS_STACK,
  PROVA_CERTIFICADOS,
  esquemaCertificados,
  esquemaEvidencias,
  esquemaStack,
} from "../../src-pedro/conteudo/esquemas";
import { RAIZ, lerArquivo, lerJson } from "./conteudo-fs";
import { numerosDoTexto } from "./paridade-en";

/**
 * Rodada 2 (R1, conteúdo e dados): posicionamento abrangente, 3 provas com nome/ícone/número, CV base completo
 * (competências em grupos, experiência problema → o que fiz → resultado, 10 certificados), stack com "como uso"
 * e "problema", trajetória com marcos e mídia com os 4 registros. Cada regra tem um canário (L-0006).
 */
const IDIOMAS = ["pt", "en"] as const;
const evidencias = esquemaEvidencias.parse(lerJson("evidence.json"));
const porId = new Map(evidencias.map((e) => [e.id, e]));

const RE_FABRICA = /ch[ãa]o de f[áa]brica|shop floor|factory floor/i;
const ROTULOS = {
  pt: { problema: "Problema", fiz: "O que fiz", resultado: "Resultado" },
  en: { problema: "Problem", fiz: "What I did", resultado: "Result" },
} as const;

/** Seção H2 `n` (0 = primeira) do corpo do CV, já dividida em H3 → linhas. */
function secoes(corpo: string): { titulo: string; linhas: string[] }[] {
  return corpo
    .split(/^## /m)
    .slice(1)
    .map((bloco) => {
      const [titulo, ...resto] = bloco.split(/\r?\n/);
      return { titulo: (titulo as string).trim(), linhas: resto };
    });
}

/** H3 → linhas não vazias que o seguem. */
function h3s(linhas: string[]): { titulo: string; linhas: string[] }[] {
  const saida: { titulo: string; linhas: string[] }[] = [];
  for (const l of linhas) {
    if (l.startsWith("### ")) saida.push({ titulo: l.slice(4).trim(), linhas: [] });
    else if (l.trim() && saida.length) saida[saida.length - 1]?.linhas.push(l.trim());
  }
  return saida;
}

describe("posicionamento (A04, A05, D-R02)", () => {
  for (const idioma of IDIOMAS) {
    it(`${idioma}: home e CV com a mesma headline, sem chão de fábrica no h1, e a Copel como empresa da família`, () => {
      const home = lerArquivo(`home.${idioma}.md`);
      const cv = lerArquivo(`cv.${idioma}.md`);
      const headline = home.dados.headline as string;
      expect(cv.dados.headline).toBe(headline);
      expect(headline).not.toMatch(RE_FABRICA);
      expect(headline.length).toBeGreaterThan(30);
      const sub = home.dados.subheadline as string;
      // 2026-12-15 (prompt do Pedro): o subtítulo novo, escrito por ele, nomeia Copel e Ailow; "família" e 2015
      // saíram da abertura e seguem no corpo da home, no CV e na trajetória.
      expect(sub).toMatch(/Copel/);
      expect(sub).toMatch(/Ailow/);
      // D-R03: nenhum fato novo sobre disponibilidade ou saída da Copel
      const todo = `${home.corpo}\n${sub}\n${cv.corpo}`;
      expect(todo).not.toMatch(/dispon[íi]vel imediat|available immediately|sa[íi] da Copel|left Copel/i);
    });

    // 2026-12-15 (prompt do Pedro): a home leva às 4 especialidades pelo trabalho feito e não anuncia funções procuradas.
    it(`${idioma}: a home leva às 4 especialidades, sem anunciar funções procuradas`, () => {
      const { corpo } = lerArquivo(`home.${idioma}.md`);
      const base = idioma === "pt" ? "para" : "en/para";
      for (const f of ["fde", "iiot", "automacao", "produto"]) expect(corpo).toContain(`(/${base}/${f})`);
      expect(corpo).not.toMatch(/Procuro funções|I am looking for/);
      expect(corpo).toContain(
        idioma === "pt"
          ? "Escolha um projeto para conhecer o problema, as decisões que tomei e como testei a solução."
          : "Pick a project to see the problem, the decisions I made and how I tested the solution.",
      );
    });
  }
});

describe("provas da home (A06): nome, o que é, número e glifo", () => {
  for (const idioma of IDIOMAS) {
    it(`${idioma}: Ailow Cloud, Ailow Pulse e SGI Copel, cada um com evidência existente`, () => {
      const provas = lerArquivo(`home.${idioma}.md`).dados.provas as Array<Record<string, string>>;
      expect(provas.map((p) => p.nome)).toEqual(["Ailow Cloud", "Ailow Pulse", "SGI Copel"]);
      expect(provas.map((p) => p.icone)).toEqual(["cloud", "pulse", "sgi"]);
      for (const p of provas) {
        expect(p.o_que_e?.length, p.nome).toBeGreaterThan(10);
        expect(p.numero, p.nome).toMatch(/\d/);
        expect(porId.has(p.evidencia as string), p.evidencia).toBe(true);
      }
    });
  }

  it("o número de cada prova aparece na métrica da evidência (a fonte), não é escrito à mão", () => {
    const provas = lerArquivo("home.pt.md").dados.provas as Array<Record<string, string>>;
    for (const p of provas) {
      const metrica = porId.get(p.evidencia as string)?.metrica ?? "";
      const dosNumeros = [...numerosDoTexto(p.numero as string)].filter((n) => n !== "0");
      const naFonte = numerosDoTexto(`${metrica} ${porId.get(p.evidencia as string)?.data ?? ""}`);
      const faltando = dosNumeros.filter((n) => !naFonte.has(n));
      expect(faltando, p.nome).toEqual([]);
    }
  });
});

describe("certificados (P02, D-R06)", () => {
  const cert = esquemaCertificados.parse(lerJson("certificados.json"));

  it("10 certificados, prova = página do LinkedIn, sem código de credencial", () => {
    expect(cert.itens).toHaveLength(10);
    expect(cert.prova).toBe(PROVA_CERTIFICADOS);
    expect(JSON.stringify(cert)).not.toMatch(/credencial|credential|credentialId|código/i);
  });

  it("canário: 9 certificados e chave extra (código de credencial) reprovam", () => {
    expect(esquemaCertificados.safeParse({ ...cert, itens: cert.itens.slice(1) }).success).toBe(false);
    const comCodigo = { ...cert, itens: cert.itens.map((i, n) => (n === 0 ? { ...i, credencial: "ABC123" } : i)) };
    expect(esquemaCertificados.safeParse(comCodigo).success).toBe(false);
  });

  for (const idioma of IDIOMAS) {
    it(`${idioma}: o CV base lista os 10 certificados (nome e emissor) e o link de prova`, () => {
      const { corpo } = lerArquivo(`cv.${idioma}.md`);
      for (const c of cert.itens) {
        expect(corpo, c.nome[idioma]).toContain(c.nome[idioma]);
        expect(corpo, c.emissor).toContain(c.emissor);
      }
      expect(corpo).toContain(PROVA_CERTIFICADOS);
    });
  }
});

describe("CV base completo (P01, P04, P05, T10)", () => {
  for (const idioma of IDIOMAS) {
    const { corpo } = lerArquivo(`cv.${idioma}.md`);
    const secs = secoes(corpo);

    it(`${idioma}: continua com as 4 seções H2 que o CvCorpo exige`, () => {
      expect(secs).toHaveLength(4);
    });

    it(`${idioma}: pelo menos 25 competências em grupos, com as do LinkedIn`, () => {
      const grupos = h3s(secs[1]?.linhas ?? []);
      expect(grupos.length).toBeGreaterThanOrEqual(4);
      const itens = grupos.flatMap((g) => g.linhas.join(" ").split(" · ").map((s) => s.trim()).filter(Boolean));
      expect(itens.length).toBeGreaterThanOrEqual(25);
      expect(new Set(itens).size).toBe(itens.length);
      const linkedin =
        idioma === "pt"
          ? ["BPMN", "Mapeamento de processos", "Automação de processos", "Docker Swarm", "Linux", "PostgreSQL", "React", "JavaScript", "Formação de preços", "Gestão de custos", "Gestão comercial"]
          : ["BPMN", "Process mapping", "Process automation", "Docker Swarm", "Linux", "PostgreSQL", "React", "JavaScript", "Pricing", "Cost management", "Commercial management"];
      const texto = itens.join(" | ");
      for (const k of linkedin) expect(texto, k).toContain(k);
    });

    it(`${idioma}: cada experiência tem pelo menos 3 itens problema → o que fiz → resultado`, () => {
      const exps = h3s(secs[2]?.linhas ?? []);
      expect(exps.length).toBeGreaterThanOrEqual(2);
      const r = ROTULOS[idioma];
      const formato = new RegExp(`^- \\*\\*${r.problema}:\\*\\* .+ \\*\\*${r.fiz}:\\*\\* .+ \\*\\*${r.resultado}:\\*\\* .+`);
      for (const e of exps) {
        const itens = e.linhas.filter((l) => l.startsWith("- "));
        expect(itens.length, e.titulo).toBeGreaterThanOrEqual(3);
        for (const i of itens) expect(i, `${e.titulo}: ${i.slice(0, 40)}`).toMatch(formato);
      }
    });

    it(`${idioma}: idioma inglês no texto exato`, () => {
      expect(corpo).toContain(idioma === "pt" ? "Inglês: avançado" : "English: advanced");
      expect(corpo).not.toMatch(/intermedi[aá]rio-avançado|upper-intermediate|intermediate-advanced|avançado-intermediário/i);
    });

    it(`${idioma}: nenhum selo pendente novo`, () => {
      expect(corpo).not.toContain("{{PREENCHER");
    });
  }
});

describe("stack (P03, P04): grupo, como uso e problema, PT e EN", () => {
  const pt = esquemaStack.parse(lerJson("stack.pt.json"));
  const en = esquemaStack.parse(lerJson("stack.en.json"));

  it("PT e EN têm os mesmos itens, níveis, evidências, grupos (por posição) e números", () => {
    expect(en).toHaveLength(pt.length);
    pt.forEach((p, i) => {
      const e = en[i];
      expect(e?.nivel, p.nome).toBe(p.nivel);
      expect(e?.evidencia, p.nome).toBe(p.evidencia);
      expect(GRUPOS_STACK.en.indexOf(e?.grupo as (typeof GRUPOS_STACK.en)[number]), p.nome).toBe(
        GRUPOS_STACK.pt.indexOf(p.grupo as (typeof GRUPOS_STACK.pt)[number]),
      );
      expect([...numerosDoTexto(`${e?.como_uso} ${e?.problema}`)].sort(), p.nome).toEqual([...numerosDoTexto(`${p.como_uso} ${p.problema}`)].sort());
    });
  });

  it("os 6 grupos aparecem, cada item com evidência existente e frases não vazias", () => {
    expect(new Set(pt.map((p) => p.grupo))).toEqual(new Set(GRUPOS_STACK.pt));
    expect(new Set(en.map((p) => p.grupo))).toEqual(new Set(GRUPOS_STACK.en));
    for (const p of [...pt, ...en]) {
      expect(porId.has(p.evidencia), p.evidencia).toBe(true);
      expect(p.como_uso.length, p.nome).toBeGreaterThan(20);
      expect(p.problema.length, p.nome).toBeGreaterThan(20);
    }
  });

  it("as tecnologias do LinkedIn estão na stack (Linux, PostgreSQL, React, JavaScript, Docker Swarm, BPMN)", () => {
    const nomes = pt.map((p) => p.nome).join(" | ");
    for (const k of ["Linux", "Postgres", "React", "Docker Swarm", "BPMN"]) expect(nomes, k).toContain(k);
    expect(nomes).toMatch(/TypeScript/);
  });

  it("canário: item sem como_uso e grupo desconhecido reprovam", () => {
    const base = pt[0] as (typeof pt)[number];
    const { como_uso: _, ...semComoUso } = base;
    expect(esquemaStack.safeParse([...pt.slice(1), semComoUso]).success).toBe(false);
    expect(esquemaStack.safeParse([...pt.slice(1), { ...base, grupo: "Outro" }]).success).toBe(false);
  });
});

describe("trajetória (P07): marcos com data e prova, PT e EN", () => {
  const pt = lerArquivo("trajetoria.pt.md").dados.marcos as Array<Record<string, string>>;
  const en = lerArquivo("trajetoria.en.md").dados.marcos as Array<Record<string, string>>;

  it("tem pelo menos os 10 marcos do apex, em ordem de data, e a mesma sequência em EN", () => {
    expect(pt.length).toBeGreaterThanOrEqual(10);
    const datas = pt.map((m) => m.data as string);
    expect([...datas].sort()).toEqual(datas);
    expect(en.map((m) => [m.data, m.evidencia, m.prova])).toEqual(pt.map((m) => [m.data, m.evidencia, m.prova]));
  });

  it("a prova de um marco com evidência é a da evidência", () => {
    for (const m of pt) {
      if (m.evidencia) expect(m.prova, m.titulo).toBe(porId.get(m.evidencia)?.prova);
    }
  });

  it("os números de cada marco são os mesmos em PT e EN", () => {
    pt.forEach((m, i) => {
      expect([...numerosDoTexto(`${en[i]?.titulo} ${en[i]?.texto}`)].sort(), m.titulo).toEqual([...numerosDoTexto(`${m.titulo} ${m.texto}`)].sort());
    });
  });
});

describe("mídia (P08): 4 registros, vídeos só do que já foi importado", () => {
  for (const idioma of IDIOMAS) {
    const dados = lerArquivo(`midia.${idioma}.md`).dados as {
      registros: Array<{ evidencia: string; data: string; poster?: string; videos: Array<{ slug: string }> }>;
      videos_bancada: Array<{ slug: string }>;
    };

    it(`${idioma}: UFC, Record, Verdes Mares e Sindigráfica, em ordem de data, com evidência existente`, () => {
      expect(dados.registros.map((r) => r.evidencia)).toEqual([
        "midia-ufc-experiencias-inspiradoras",
        "midia-tv-record",
        "midia-tv-verdes-mares",
        "midia-palestra-sindigrafica",
      ]);
      const datas = dados.registros.map((r) => r.data);
      expect([...datas].sort()).toEqual(datas);
    });

    it(`${idioma}: todo pôster e todo vídeo citado existe em public/ (nada inventado)`, () => {
      for (const r of dados.registros) if (r.poster) expect(existsSync(join(RAIZ, "public", r.poster)), r.poster).toBe(true);
      const slugs = [...dados.registros.flatMap((r) => r.videos), ...dados.videos_bancada].map((v) => v.slug);
      expect(slugs.length).toBeGreaterThanOrEqual(3);
      for (const s of slugs) {
        for (const arq of ["video-720p.mp4", "poster.webp", "legenda.vtt"]) expect(existsSync(join(RAIZ, "public", "midia", s, arq)), `${s}/${arq}`).toBe(true);
      }
    });
  }
});
