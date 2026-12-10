import { lerTitulo } from "../../src/changelog/regras";
import type { Escopo } from "../../src/changelog/tipos";
import type { Idioma } from "../config/site";
import type { AREAS } from "../conteudo/esquemas";

/**
 * Rodada 3, S5 (Q18, Q24): o diário do pedro.ailow organizado por tema e por mês. Funções puras: a página
 * (`components/paginas/Diario.astro`) e os testes (`test/pedro/r3-diario.test.ts`) usam as mesmas.
 *
 * Tema = a frente (escopo) do título Conventional Commit de cada entrada, agrupada nas áreas das evidências
 * (`AREAS`). Sites e Apps viram um tema só (6 entradas não justificam 2 botões); a engenharia (infra, harness e o
 * próprio site) não tem área de evidência e ganha o tema dela (D-R3-S5-02). Frente nova sem tema derruba o build.
 */
type Area = (typeof AREAS)[number];
interface Tema {
  id: string;
  area: Area | null;
  escopos: readonly Escopo[];
  nome: Record<Idioma, string>;
}

export const TEMAS_DIARIO = [
  { id: "sgi", area: "SGI", escopos: ["sgi"], nome: { pt: "SGI", en: "SGI" } },
  { id: "iot", area: "IoT", escopos: ["iot", "pulse"], nome: { pt: "IoT e Pulse", en: "IoT and Pulse" } },
  { id: "cloud", area: "Cloud", escopos: ["cloud"], nome: { pt: "Ailow Cloud", en: "Ailow Cloud" } },
  { id: "agentes", area: "Agentes", escopos: ["n8n", "ia"], nome: { pt: "Agentes e automação", en: "Agents and automation" } },
  { id: "gestao", area: "Gestao", escopos: ["negocio", "brand"], nome: { pt: "Gestão e negócio", en: "Management and business" } },
  { id: "midia", area: "Midia", escopos: ["talk", "video"], nome: { pt: "Mídia e palestras", en: "Media and talks" } },
  { id: "formacao", area: "Formacao", escopos: ["learn"], nome: { pt: "Formação", en: "Education" } },
  { id: "sites", area: "Sites", escopos: ["side"], nome: { pt: "Sites e apps", en: "Sites and apps" } },
  {
    id: "engenharia",
    area: null,
    escopos: ["infra", "harness", "site"],
    nome: { pt: "Engenharia e este site", en: "Engineering and this site" },
  },
] as const satisfies readonly Tema[];

export type TemaId = (typeof TEMAS_DIARIO)[number]["id"];

const TEMA_DO_ESCOPO = new Map<string, TemaId>(TEMAS_DIARIO.flatMap((t) => t.escopos.map((e) => [e, t.id] as const)));

/** Tema de uma entrada pelo título ("tipo(escopo): …"). Título fora do padrão ou frente sem tema: erro. */
export function temaDoTitulo(titulo: string): TemaId {
  const t = lerTitulo(titulo);
  if (!t) throw new Error(`diário: título fora do padrão "tipo(escopo): descrição": ${titulo}`);
  const tema = TEMA_DO_ESCOPO.get(t.escopo);
  if (!tema) throw new Error(`diário: a frente "${t.escopo}" não tem tema (src-pedro/lib/diario.ts)`);
  return tema;
}

export interface EntradaDiario {
  numero: number;
  /** "AAAA" ou "AAAA-MM". */
  data: string;
  titulo: string;
}

export interface MesDiario {
  /** A própria `data` das entradas: "AAAA-MM" ou "AAAA" (só o ano). */
  chave: string;
  /** Do maior para o menor. */
  numeros: number[];
}

export interface ModeloDiario {
  total: number;
  inicio: string;
  fim: string;
  /** Do mais recente ao mais antigo; o ano sozinho vem depois dos meses do mesmo ano. */
  meses: MesDiario[];
  anos: string[];
  /** Só os temas com entrada, na ordem de TEMAS_DIARIO. */
  temas: Array<{ id: TemaId; numeros: number[] }>;
  temaDe: Map<number, TemaId>;
}

/** "2025" ordena antes de "2025-01" (a mesma regra do feed, `src/changelog/regras.ts`). */
const ordem = (data: string) => (data.length === 4 ? `${data}-00` : data);
const decrescente = (a: number, b: number) => b - a;

export function montarDiario(entradas: readonly EntradaDiario[]): ModeloDiario {
  const temaDe = new Map<number, TemaId>();
  const porMes = new Map<string, number[]>();
  for (const e of entradas) {
    temaDe.set(e.numero, temaDoTitulo(e.titulo));
    porMes.set(e.data, [...(porMes.get(e.data) ?? []), e.numero]);
  }
  const chaves = [...porMes.keys()].sort((a, b) => ordem(b).localeCompare(ordem(a)));
  const meses = chaves.map((chave) => ({ chave, numeros: [...(porMes.get(chave) ?? [])].sort(decrescente) }));
  const temas = TEMAS_DIARIO.map((t) => ({
    id: t.id as TemaId,
    numeros: entradas.filter((e) => temaDe.get(e.numero) === t.id).map((e) => e.numero).sort(decrescente),
  })).filter((t) => t.numeros.length > 0);
  return {
    total: entradas.length,
    inicio: chaves[chaves.length - 1] ?? "",
    fim: chaves[0] ?? "",
    meses,
    anos: [...new Set(chaves.map((c) => c.slice(0, 4)))],
    temas,
    temaDe,
  };
}

const MESES_LONGOS = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
} as const;

/** "dezembro de 2026" / "December 2026"; só o ano quando a data é "AAAA". */
export function rotuloMes(chave: string, idioma: Idioma): string {
  const [ano = "", mes] = chave.split("-");
  if (!mes) return ano;
  const nome = MESES_LONGOS[idioma][Number(mes) - 1] ?? mes;
  return idioma === "pt" ? `${nome} de ${ano}` : `${nome} ${ano}`;
}

export const idMes = (chave: string) => `mes-${chave}`;
export const idTema = (id: string) => `tema-${id}`;
export const nomeTema = (id: TemaId, idioma: Idioma): string => TEMAS_DIARIO.find((t) => t.id === id)?.nome[idioma] ?? id;
