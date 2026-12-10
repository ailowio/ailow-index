/**
 * Rodada 3, S6 (Q26): realce das quantidades com prova nos marcos da /trajetoria ("27 máquinas", "111 minutos").
 * Só corta o texto em trechos; juntar os trechos devolve o texto original (o conteúdo é de outra sessão).
 */
export interface TrechoMarco {
  texto: string;
  /** O trecho é uma quantidade a realçar (só os dígitos). */
  num: boolean;
}

// Inteiro solto seguido de espaço e de uma palavra de 3+ letras. Fica de fora: data (29/10), versão (v1.0, 1.12.0),
// norma (NR-10), parte de "4.0", número colado em vírgula ou dois-pontos, ano (19xx/20xx) e "26 a 29" (palavra curta).
const QUANTIDADE = /(?<![\p{L}\p{N}/.,:-])(?!(?:19|20)\d\d(?!\p{N}))\d+(?![\p{N}/.,:-])(?=\s\p{L}{3,})/gu;

export function trechosDoMarco(texto: string): TrechoMarco[] {
  const saida: TrechoMarco[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(QUANTIDADE)) {
    const inicio = m.index ?? 0;
    if (inicio > ultimo) saida.push({ texto: texto.slice(ultimo, inicio), num: false });
    saida.push({ texto: m[0], num: true });
    ultimo = inicio + m[0].length;
  }
  if (ultimo < texto.length || saida.length === 0) saida.push({ texto: texto.slice(ultimo), num: false });
  return saida;
}
