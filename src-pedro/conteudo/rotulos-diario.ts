import type { Idioma } from "../config/site";

/**
 * Rótulos do diário reorganizado (rodada 3, S5: Q18, Q24). Texto de estrutura; os números vêm do feed
 * (`lib/diario.ts`). `{n}` no `status` é trocado pelo script dos filtros.
 */
export const ROTULOS_DIARIO = {
  pt: {
    resumo: "Resumo",
    resumoTexto: (n: number, temas: number, inicio: string, fim: string) =>
      `${n} entregas registradas de ${inicio} a ${fim}, em ${temas} temas: do sistema de gestão da fábrica (SGI) aos sensores do Pulse, ao Ailow Cloud e aos agentes de IA. Cada entrada traz a data e a prova, e o número dela é o link permanente usado no CV, na stack e nos cases.`,
    entregas: "entregas registradas",
    temas: "temas",
    periodo: "período",
    recentes: (mes: string) => `em ${mes}, o mês mais recente`,
    sumario: "Sumário",
    porTema: "Por tema",
    porMes: "Por mês",
    filtros: "Filtrar o diário",
    tema: "Tema",
    todos: "Todos",
    periodoRotulo: "Período",
    todoPeriodo: "Todo o período",
    anoInteiro: (ano: string) => `${ano} inteiro`,
    status: (total: number) => `Mostrando {n} de ${total} entradas.`,
    entradas: (n: number) => (n === 1 ? "1 entrada" : `${n} entradas`),
    indice: "Entradas por tema",
    voltar: "Voltar ao sumário",
    provaPublica: "Prova pública:",
    provaPrivada: "Prova privada:",
  },
  en: {
    resumo: "Summary",
    resumoTexto: (n: number, temas: number, inicio: string, fim: string) =>
      `${n} deliveries recorded from ${inicio} to ${fim}, across ${temas} themes: from the factory’s management system (SGI) to the Pulse sensors, Ailow Cloud and the AI agents. Each entry has its date and proof, and its number is the permanent link used in the CV, the stack and the cases.`,
    entregas: "deliveries recorded",
    temas: "themes",
    periodo: "period",
    recentes: (mes: string) => `in ${mes}, the latest month`,
    sumario: "Contents",
    porTema: "By theme",
    porMes: "By month",
    filtros: "Filter the journal",
    tema: "Theme",
    todos: "All",
    periodoRotulo: "Period",
    todoPeriodo: "Whole period",
    anoInteiro: (ano: string) => `All of ${ano}`,
    status: (total: number) => `Showing {n} of ${total} entries.`,
    entradas: (n: number) => (n === 1 ? "1 entry" : `${n} entries`),
    indice: "Entries by theme",
    voltar: "Back to contents",
    provaPublica: "Public proof:",
    provaPrivada: "Private proof:",
  },
} as const satisfies Record<Idioma, unknown>;
