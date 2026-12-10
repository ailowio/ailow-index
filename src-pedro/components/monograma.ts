/**
 * Monograma "PF" do subdomínio (rodada 3, Q04): fonte única do desenho. Usam este arquivo o cabeçalho
 * (`Monograma.astro`), o gerador dos ícones (`scripts/icones-pedro.mjs`: favicon SVG, PNG 192/512/maskable e
 * apple-touch-icon) e o teste que trava a igualdade (`test/pedro/r3-casca-pwa.test.ts`).
 *
 * Grade e traço do sistema de ícones do site (`GlifoSvg.astro`): viewBox 24x24, traço 2, ponta quadrada, quina
 * reta. P com a barriga reta (x 4–10, y 5–12) e F com a haste em x 15; margem de 3 unidades em volta, 3 entre as
 * letras: legível de 20 px para cima.
 */
export const MONOGRAMA = {
  viewBox: "0 0 24 24",
  traco: 2,
  /** P: haste e barriga num traço só; F: haste com a barra de cima, depois a do meio. */
  tracos: "M4 19V5h6v7H4M15 19V5h5M15 12h4",
} as const;
