import type { ICONES_LINHA } from "./esquemas";

/**
 * Glifos da linha do tempo do case narrativo: SVG 24x24 de traço, quina reta (mesma família do GlifoSvg do site).
 * Todo elemento leva `pathLength="1"`: a animação CSS desenha o traço de 1 a 0 de `stroke-dashoffset`.
 */
const p = (d: string) => `<path pathLength="1" d="${d}"/>`;

export const GLIFOS_LINHA: Record<(typeof ICONES_LINHA)[number], string> = {
  // Capelo: o MBA.
  formacao: p("M2 9l10-5 10 5-10 5z") + p("M6 11v5c3 2 9 2 12 0v-5") + p("M22 9v6"),
  // Planilha com a curva subindo: o estudo de viabilidade.
  planilha: p("M3 3h18v18H3z") + p("M3 9h18") + p("M7 17l3-3 3 2 4-4"),
  // Fábrica com dente de serra: a operação adquirida.
  fabrica: p("M2 21V11l6 3v-3l6 3v-3l6 3V5h2v16z") + p("M6 18h2M11 18h2M16 18h2"),
  // Manômetro no vermelho: o aluguel pesando.
  pressao: p("M3 17a9 9 0 0 1 18 0") + p("M12 17l5-6") + p("M2 21h20"),
  // Planta baixa com o fluxo do fundo à expedição.
  planta: p("M3 3h18v18H3z") + p("M3 12h7v9") + p("M14 7h3v3") + p("M17 7l-4 4"),
  // Caminhão: a mudança de 19/07/2025.
  caminhao: p("M2 6h12v11H2z") + p("M14 10h4l4 4v3h-8") + p("M5 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0") + p("M15 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0"),
  // Raio: a elétrica refeita.
  raio: p("M13 2L4 14h7l-1 8 9-12h-7z"),
  // Dois processos ligados: o mapeamento de processos.
  fluxo: p("M3 3h7v7H3z") + p("M14 14h7v7h-7z") + p("M6.5 10v7.5H14"),
  // Código: o SGI.
  codigo: p("M8 7l-5 5 5 5") + p("M16 7l5 5-5 5") + p("M14 4l-4 16"),
  // Quadro de comando com botão de emergência: NR-10/NR-12 e, depois, o sensor.
  quadro: p("M4 3h16v18H4z") + p("M8 7h8") + p("M8 11h3M14 11h2") + p("M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0"),
};
