import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PEDRO_PUBLIC_LAUNCH } from "../src-pedro/config/lancamento";
import { APPS, appsDaHome } from "../src/config/apps";
import {
  PEDRO_URL,
  ROTAS_PESSOAIS,
  comentar,
  linkFundador,
  nginxRedirects,
  redirectsAtivos,
} from "../src/config/separacao";

/**
 * Fase 6 da SPEC (separação Pedro × Ailow): tudo que liga o apex ao subdomínio fica desligado atrás de
 * PEDRO_PUBLIC_LAUNCH (regra 6) e os copies da Ailow falam em voz institucional.
 */
const raiz = join(import.meta.dirname, "..");
const ler = (p: string) => readFileSync(join(raiz, p), "utf8");

/** Linhas do nginx que valem (não comentadas) e que mandam para o subdomínio pessoal. */
/**
 * Linhas ativas que MANDAM alguém para o subdomínio (return/rewrite com a URL dele). O `server_name` do server
 * próprio do pedro (ADR 010, W1-e) serve o subdomínio, não redireciona o apex, e por isso não conta.
 */
function linhasAtivasParaOSubdominio(conf: string): string[] {
  return conf
    .split("\n")
    .filter((l) => !l.trim().startsWith("#"))
    .filter((l) => l.includes("pedro.ailow.com.br"))
    .filter((l) => /\b(return|rewrite)\b/.test(l));
}

function arquivos(dir: string): string[] {
  return readdirSync(join(raiz, dir)).flatMap((n) => {
    const rel = `${dir}/${n}`;
    return statSync(join(raiz, rel)).isDirectory() ? arquivos(rel) : [rel];
  });
}

/** Texto que a pessoa lê: sem as linhas de comentário. */
const semComentarios = (s: string) =>
  s
    .split("\n")
    .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
    .join("\n");

const PRIMEIRA_PESSOA =
  /\b(Fiz|Levo|Digitalizei|sensorizei|montei|escrevi|Mando|Pergunto|comigo|Implementei|Estou testando|Estou construindo)\b|minha fábrica|que sou sócio|eu levaria|que eu uso|que uso na|que tenho lá|usos que tenho/;

describe("redirects 301 das rotas pessoais (atrás da flag)", () => {
  it("a flag de lançamento segue desligada nesta branch", () => {
    expect(PEDRO_PUBLIC_LAUNCH).toBe(false);
  });

  it("com a flag falsa nenhum redirect está ativo e o trecho do nginx é vazio", () => {
    expect(redirectsAtivos(false)).toEqual([]);
    expect(nginxRedirects(false)).toBe("");
    expect(linkFundador(false)).toBeNull();
  });

  it("o nginx.conf não manda nenhuma rota do apex para o subdomínio enquanto a flag for falsa", () => {
    const conf = ler("ops/web/nginx.conf");
    if (PEDRO_PUBLIC_LAUNCH) {
      expect(linhasAtivasParaOSubdominio(conf).length).toBe(nginxRedirects(true).split("return 301").length - 1);
    } else {
      expect(linhasAtivasParaOSubdominio(conf)).toEqual([]);
    }
  });

  it("o bloco pronto no nginx.conf (comentado) é exatamente o gerado por src/config/separacao.ts", () => {
    const conf = ler("ops/web/nginx.conf");
    const bloco = PEDRO_PUBLIC_LAUNCH ? nginxRedirects(true) : comentar(nginxRedirects(true), "    ");
    expect(conf).toContain(bloco);
  });

  it("a rota antiga continua respondendo: não há redirect do Astro para as rotas pessoais", () => {
    const astro = ler("astro.config.mjs");
    // Chave de redirect (`"/rota": {`), não o destino de outro (o 301 de /pedro/entrevistas aponta para /na-tv).
    for (const r of ROTAS_PESSOAIS) expect(astro).not.toMatch(new RegExp(`"${r.de}"\\s*:`));
  });

  it("as páginas pessoais do apex continuam no código enquanto não houver lançamento", () => {
    for (const p of ["src/pages/trajetoria.astro", "src/pages/na-tv.astro", "src/pages/bio.astro"]) {
      expect(statSync(join(raiz, p)).isFile(), p).toBe(true);
    }
  });

  // Canários: a mesma lógica, com a flag verdadeira, tem de ligar tudo (senão o teste acima não provaria nada).
  it("canário: com a flag verdadeira os 301 existem e apontam para o subdomínio", () => {
    const ativos = redirectsAtivos(true);
    expect(ativos.map((r) => r.de)).toEqual(["/trajetoria", "/na-tv", "/bio"]);
    expect(ativos.every((r) => r.para.startsWith(PEDRO_URL))).toBe(true);
    const nginx = nginxRedirects(true);
    expect(nginx).toContain("location = /trajetoria {");
    expect(nginx).toContain("location = /na-tv/ {");
    expect(nginx).toContain("return 301 https://pedro.ailow.com.br/midia/;");
    expect(linkFundador(true)).toBe(PEDRO_URL);
  });

  it("canário: o detector reprova um nginx com o bloco descomentado", () => {
    const aberto = `server {\n${nginxRedirects(true)}\n}`;
    expect(linhasAtivasParaOSubdominio(aberto).length).toBeGreaterThan(0);
    const fechado = `server {\n${comentar(nginxRedirects(true), "    ")}\n}`;
    expect(linhasAtivasParaOSubdominio(fechado)).toEqual([]);
  });
});

describe("nenhum link do ailow.com.br para o subdomínio antes do lançamento (regra 6)", () => {
  it("só src/config/separacao.ts conhece a URL do subdomínio", () => {
    const achados = arquivos("src")
      .filter((p) => /\.(astro|ts|json|md)$/.test(p) && p !== "src/config/separacao.ts")
      .filter((p) => !p.startsWith("src/content/"))
      .filter((p) => ler(p).includes("pedro.ailow.com.br"));
    expect(achados).toEqual([]);
  });

  it("o bloco Fundador da /sobre usa linkFundador e não escreve a URL à mão", () => {
    const sobre = ler("src/pages/sobre.astro");
    expect(sobre).toContain("linkFundador(");
    expect(sobre).toContain("Fundador");
    expect(sobre).not.toContain("pedro.ailow.com.br");
  });

  it("a grade da home: com o lançamento ligado, Trajetória e Na TV saem; desligado, ficam", () => {
    const ids = (l: boolean) => appsDaHome(l).map((a) => a.id);
    expect(ids(false)).toEqual(APPS.map((a) => a.id));
    expect(ids(true)).not.toContain("trajetoria");
    expect(ids(true)).not.toContain("entrevistas");
    expect(ids(true)).toContain("pedro");
  });
});

describe("voz institucional nas páginas da Ailow", () => {
  const ARQUIVOS = [
    "src/pages/index.astro",
    "src/pages/sobre.astro",
    "src/pages/consultoria.astro",
    "src/pages/educacao.astro",
    "src/pages/vem-ai.astro",
    "src/pages/pulse.astro",
    "src/pages/cloud.astro",
    "src/pages/explorar/index.astro",
    "src/data/consultoria.ts",
    "src/data/educacao.ts",
    "src/data/vem-ai.ts",
    "src/data/ia-no-seu-negocio.ts",
    "src/data/diario.ts",
    "src/config/og.ts",
    "scripts/og.mjs",
  ];

  it("nenhum desses arquivos fala na primeira pessoa do Pedro", () => {
    for (const p of ARQUIVOS) expect(semComentarios(ler(p)), p).not.toMatch(PRIMEIRA_PESSOA);
  });

  it("a home chama a Copel de cliente zero", () => {
    const home = ler("src/pages/index.astro");
    expect(home).toContain("nosso cliente zero");
    expect(home).toContain("Copel");
  });

  it("canário: o detector pega a voz antiga", () => {
    for (const antigo of [
      "Digitalizei e sensorizei a minha fábrica.",
      "Fiz na minha fábrica.",
      "A fábrica de que sou sócio.",
      "Estou testando a v1.9",
      "montei um fluxo no n8n",
    ]) {
      expect(antigo).toMatch(PRIMEIRA_PESSOA);
    }
  });
});
