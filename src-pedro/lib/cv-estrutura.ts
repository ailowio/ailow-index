/**
 * Estrutura do CV (Rodada 2, P01/P04): lê o corpo Markdown de `content/pedro/cv.<idioma>.md` e devolve dados que a UI
 * desenha (grupos de competências, experiências em problema → o que fiz → resultado). Funções puras, sem Astro:
 * o texto continua sendo o do conteúdo (ADR 006); aqui só se separa o que o Markdown já diz.
 */
import type { Idioma } from "../config/site";

export interface ItemExperiencia {
  problema: string;
  fiz: string;
  resultado: string;
  /** Caminho do case ("/cases/x" ou "/en/cases/x") e o slug dele; ausente se o item não cita case. */
  caso?: { href: string; slug: string };
  /** Rodada 3 (Q11): ids de evidência citados depois do case (" · ev:id"); a página os liga à prova de cada um. */
  provas?: string[];
}
export interface Cargo {
  titulo: string;
  /** Rodada 3 (Q11): parágrafo de contexto do cargo (o texto do H3 que não é item de lista); ausente se não houver. */
  contexto?: string;
  itens: ItemExperiencia[];
}
export interface GrupoCompetencias {
  titulo: string;
  itens: string[];
}
export interface CvEstrutura {
  resumo: string[];
  competencias: GrupoCompetencias[];
  experiencia: Cargo[];
  formacao: string[];
  midia: string[];
  idiomas: string[];
}

/** Rótulos dos 3 passos de cada item, por idioma, na ordem em que aparecem no Markdown. */
const PASSOS = {
  pt: ["Problema", "O que fiz", "Resultado"],
  en: ["Problem", "What I did", "Result"],
} as const;

function dividirNivel(md: string, nivel: 2 | 3): { titulo: string; corpo: string }[] {
  const marca = "#".repeat(nivel);
  const re = new RegExp(`^${marca} (.+?)\\s*$`, "gm");
  const achados = [...md.matchAll(re)];
  return achados.map((m, i) => ({
    titulo: m[1] as string,
    corpo: md.slice((m.index ?? 0) + m[0].length, achados[i + 1]?.index ?? md.length).trim(),
  }));
}

const linhasDeLista = (corpo: string): string[] =>
  corpo
    .split(/\r?\n/)
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2).trim());

/**
 * Um item de experiência: três passos rotulados em negrito e, no fim, "([case](/…))". Rodada 3: dentro do mesmo
 * parêntese podem vir provas, "([case](/cases/x) · ev:id-a · ev:id-b)", com ids de `evidence.json`.
 */
export function lerItemExperiencia(linha: string, idioma: Idioma): ItemExperiencia {
  let texto = linha.trim();
  let caso: ItemExperiencia["caso"];
  let provas: string[] | undefined;
  const c = /\s*\(\[case\]\((\/(?:en\/)?cases\/([a-z0-9-]+))\)((?: · ev:[a-z0-9]+(?:-[a-z0-9]+)*)*)\)\.?\s*$/.exec(texto);
  if (c) {
    caso = { href: c[1] as string, slug: c[2] as string };
    const ids = (c[3] ?? "").split(" · ev:").slice(1);
    if (ids.length) provas = ids;
    texto = texto.slice(0, c.index).trim();
  }
  const partes = texto.split(/\*\*([^*]+?):\*\*/);
  // partes = ["", rótulo1, texto1, rótulo2, texto2, rótulo3, texto3]
  const rotulos = [partes[1], partes[3], partes[5]];
  if (partes.length !== 7 || partes[0]?.trim() !== "" || rotulos.join("|") !== PASSOS[idioma].join("|")) {
    throw new Error(`item de experiência fora do formato ${PASSOS[idioma].join(" → ")}: ${linha.slice(0, 60)}`);
  }
  const [problema, fiz, resultado] = [partes[2], partes[4], partes[6]].map((t) => (t ?? "").trim());
  if (!problema || !fiz || !resultado) throw new Error(`item de experiência com passo vazio: ${linha.slice(0, 60)}`);
  const item: ItemExperiencia = { problema, fiz, resultado };
  if (caso) item.caso = caso;
  if (provas) item.provas = provas;
  return item;
}

/** Texto do H3 de um cargo que não é item de lista: o contexto (parágrafos unidos por espaço). */
const contextoDe = (corpo: string): string | undefined => {
  const linhas = corpo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("- "));
  return linhas.length ? linhas.join(" ") : undefined;
};

export function lerCvEstrutura(md: string, idioma: Idioma): CvEstrutura {
  const h2 = dividirNivel(md, 2);
  if (h2.length !== 4) throw new Error(`o CV precisa de 4 seções H2; veio ${h2.length}`);
  const [resumo, competencias, experiencia, final] = h2 as [(typeof h2)[number], (typeof h2)[number], (typeof h2)[number], (typeof h2)[number]];
  const subFinal = dividirNivel(final.corpo, 3);
  if (subFinal.length !== 4) throw new Error(`a seção final do CV precisa de 4 subseções H3; veio ${subFinal.length}`);
  const [formacao, , midia, idiomas] = subFinal as [(typeof subFinal)[number], (typeof subFinal)[number], (typeof subFinal)[number], (typeof subFinal)[number]];
  return {
    resumo: resumo.corpo.split(/\n\s*\n/).map((p) => p.trim()),
    competencias: dividirNivel(competencias.corpo, 3).map((g) => ({ titulo: g.titulo, itens: g.corpo.split(" · ").map((s) => s.trim()).filter(Boolean) })),
    experiencia: dividirNivel(experiencia.corpo, 3).map((c) => {
      const cargo: Cargo = { titulo: c.titulo, itens: linhasDeLista(c.corpo).map((l) => lerItemExperiencia(l, idioma)) };
      const contexto = contextoDe(c.corpo);
      if (contexto) cargo.contexto = contexto;
      return cargo;
    }),
    formacao: linhasDeLista(formacao.corpo),
    midia: linhasDeLista(midia.corpo),
    idiomas: linhasDeLista(idiomas.corpo),
  };
}

/**
 * Número em destaque do resultado (P04): versão, tempo em ms, porcentagem, distância em metros (rodada 3) ou contagem
 * com unidade; sem isso, a primeira data completa. Devolve null quando o texto não tem número que sirva (não se inventa
 * destaque).
 */
const NUMERO =
  /(\d+(?:[.,]\d+)?(?: a \d+(?:[.,]\d+)?|–\d+(?:[.,]\d+)?)? ?(?:ms|%|m(?![A-Za-zÀ-ÿ]))|v\d+(?:\.\d+)+|\d+ (?:cenários|módulos|máquinas|funções|Edge Functions|semanas|horas|dias|versões|scenarios|modules|machines|functions|weeks|hours|days|releases)|\d{2}\/\d{2}\/\d{4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4})/;

export function destacarNumero(texto: string): { antes: string; numero: string; depois: string } | null {
  const m = NUMERO.exec(texto);
  if (!m) return null;
  return { antes: texto.slice(0, m.index), numero: m[0], depois: texto.slice(m.index + m[0].length) };
}

/** "2026-11" → "nov/2026" (PT) ou "Nov 2026" (EN). */
export function formatarMesAno(emissao: string, idioma: Idioma): string {
  const [ano, mes] = emissao.split("-") as [string, string];
  const nomes = {
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  } as const;
  const nome = nomes[idioma][Number(mes) - 1];
  if (!nome) throw new Error(`mês inválido: ${emissao}`);
  return idioma === "pt" ? `${nome}/${ano}` : `${nome} ${ano}`;
}

export interface FocoVariante {
  /** Slugs dos cases em destaque da família: só as experiências que citam um deles ficam. */
  cases_destaque: readonly string[];
  /** Posições (0 a n-1) dos grupos de competências que ficam, na ordem em que aparecem. */
  grupos_competencias: readonly number[];
}

/**
 * Recorte da variante (D-R13): o que fica no foco da família. Cada cargo guarda ao menos o primeiro item (o cargo não
 * some do CV), e as demais experiências saem; os grupos de competências seguem `grupos_competencias`.
 * Os certificados e o resumo da variante são tratados fora daqui.
 */
export function recortarParaVariante(cv: CvEstrutura, foco: FocoVariante): CvEstrutura {
  const destaque = new Set(foco.cases_destaque);
  return {
    ...cv,
    competencias: foco.grupos_competencias.map((i) => {
      const g = cv.competencias[i];
      if (!g) throw new Error(`grupo de competências inexistente: ${i}`);
      return g;
    }),
    experiencia: cv.experiencia.map((cargo) => ({
      ...cargo,
      itens: cargo.itens.filter((it, i) => i === 0 || (it.caso !== undefined && destaque.has(it.caso.slug))),
    })),
    midia: [],
  };
}
