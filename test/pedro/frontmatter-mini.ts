/**
 * Leitor mínimo de frontmatter só para os testes de `content/pedro/` (W6). O repositório não declara um
 * parser de YAML (o do Astro é dependência transitiva) e não se adiciona dependência para um teste. O build usa o
 * parser do próprio Astro; este cobre só o subconjunto dos formatos fechados da W4 e RECUSA o resto (erro explícito),
 * para um YAML fora do formato não passar calado.
 * Suporta: `chave: valor`, strings "aspas duplas" e 'simples', número, true/false/null, listas inline `[a, "b"]`,
 * mapas e listas em bloco (`- item`, `- chave: valor` com continuação indentada).
 */
export type Valor = string | number | boolean | null | Valor[] | { [k: string]: Valor };
export type Mapa = { [k: string]: Valor };

interface Linha {
  ind: number;
  txt: string;
}

const CHAVE = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/;

function dividirNoTopo(s: string): string[] {
  const partes: string[] = [];
  let atual = "";
  let aspas: string | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i] as string;
    if (aspas) {
      atual += c;
      if (c === "\\" && aspas === '"') atual += s[++i] ?? "";
      else if (c === aspas) aspas = null;
    } else if (c === '"' || c === "'") {
      aspas = c;
      atual += c;
    } else if (c === ",") {
      partes.push(atual.trim());
      atual = "";
    } else atual += c;
  }
  if (aspas) throw new Error(`aspas não fechadas: ${s}`);
  if (atual.trim()) partes.push(atual.trim());
  return partes;
}

function escalar(bruto: string): Valor {
  const s = bruto.trim();
  if (s.startsWith('"')) {
    if (!s.endsWith('"') || s.length < 2) throw new Error(`string mal fechada: ${s}`);
    return JSON.parse(s) as string;
  }
  if (s.startsWith("'")) {
    if (!s.endsWith("'") || s.length < 2) throw new Error(`string mal fechada: ${s}`);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s.startsWith("[")) {
    if (!s.endsWith("]")) throw new Error(`lista inline mal fechada: ${s}`);
    return dividirNoTopo(s.slice(1, -1)).map(escalar);
  }
  if (/^[|>&*!{]/.test(s)) throw new Error(`construção YAML fora do subconjunto: ${s}`);
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

export function lerYaml(texto: string): Valor {
  const linhas: Linha[] = texto
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "" && !l.trim().startsWith("#"))
    .map((l) => ({ ind: (/^ */.exec(l) as RegExpExecArray)[0].length, txt: l.trim() }));
  let i = 0;

  function bloco(): Valor {
    const l = linhas[i];
    if (!l) return null;
    return l.txt.startsWith("- ") || l.txt === "-" ? sequencia(l.ind) : mapa(l.ind);
  }

  function sequencia(ind: number): Valor[] {
    const itens: Valor[] = [];
    while (i < linhas.length) {
      const l = linhas[i] as Linha;
      if (l.ind !== ind || !(l.txt.startsWith("- ") || l.txt === "-")) break;
      const resto = l.txt.slice(1).trim();
      if (resto && CHAVE.test(resto)) {
        // Item-mapa: a primeira chave está na linha do hífen; as demais, indentadas 2 a mais.
        linhas[i] = { ind: ind + 2, txt: resto };
        itens.push(mapa(ind + 2));
      } else {
        i++;
        itens.push(resto ? escalar(resto) : null);
      }
    }
    return itens;
  }

  function mapa(ind: number): Mapa {
    const saida: Mapa = {};
    while (i < linhas.length) {
      const l = linhas[i] as Linha;
      if (l.ind !== ind) {
        if (l.ind > ind) throw new Error(`indentação inesperada: ${l.txt}`);
        break;
      }
      const m = CHAVE.exec(l.txt);
      if (!m) throw new Error(`linha fora do formato: ${l.txt}`);
      const chave = m[1] as string;
      if (chave in saida) throw new Error(`chave duplicada: ${chave}`);
      i++;
      if (m[2] !== undefined && m[2] !== "") {
        saida[chave] = escalar(m[2]);
      } else {
        const prox = linhas[i];
        // Lista na mesma indentação da chave também é YAML válido.
        if (prox && (prox.ind > ind || (prox.ind === ind && prox.txt.startsWith("- ")))) saida[chave] = bloco();
        else saida[chave] = null;
      }
    }
    return saida;
  }

  const raiz = bloco();
  if (i < linhas.length) throw new Error(`sobrou conteúdo sem ler: ${(linhas[i] as Linha).txt}`);
  return raiz;
}

/** Separa frontmatter e corpo de um `.md` com `---` na primeira linha. */
export function lerMd(texto: string): { dados: Mapa; corpo: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(texto);
  if (!m) throw new Error("sem frontmatter");
  const dados = lerYaml(m[1] as string);
  if (dados === null || typeof dados !== "object" || Array.isArray(dados)) throw new Error("frontmatter não é um mapa");
  return { dados, corpo: m[2] as string };
}
