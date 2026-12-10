import { createHash } from "node:crypto";
import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { lintConteudo } from "../changelog/bloqueio.ts";
import { caminhoServido, comPeca, esquemaManifestoLongo, manifestoVazio, urlDaRelease } from "./manifesto-longo.ts";
import {
  ARQUIVOS,
  EXTENSOES_PERMITIDAS,
  type NomeArquivo,
  type SitePacote,
  TETOS_LONGO,
  esquemaSite,
} from "./pacote.ts";

/**
 * Validação e importação do pacote bancada → site (ADR 008 itens 2–3).
 * Tudo ou nada: qualquer erro recusa o pacote inteiro e nada é copiado.
 */

export interface OpcoesValidacao {
  /** Lista local de termos bloqueados (`carregarTermosLocais`); vazia nos testes. */
  termosLocais?: string[];
}

export interface ResultadoValidacao {
  erros: string[];
  site?: SitePacote;
  /** Nomes de arquivo presentes (só preenchido quando o pacote é válido). */
  arquivos: NomeArquivo[];
}

const ehNome = (n: string): n is NomeArquivo => Object.hasOwn(ARQUIVOS, n);

/** Pacote longo = `hospedagem: "release"` no site.json (lido antes do esquema, só para escolher os tetos). */
function ehPacoteLongo(raiz: string): boolean {
  try {
    const bruto = readFileSync(join(raiz, "site.json"), "utf8").replace(/^﻿/, "");
    return (JSON.parse(bruto) as { hospedagem?: unknown }).hospedagem === "release";
  } catch {
    return false;
  }
}

function lerInicio(arquivo: string, n: number): Buffer {
  const fd = openSync(arquivo, "r");
  try {
    const b = Buffer.alloc(n);
    const lidos = readSync(fd, b, 0, n, 0);
    return b.subarray(0, lidos);
  } finally {
    closeSync(fd);
  }
}

/** sha256 em blocos de 4 MiB (o mp4 longo não cabe folgado na memória de uma vez). */
function sha256De(arquivo: string): string {
  const h = createHash("sha256");
  const fd = openSync(arquivo, "r");
  try {
    const bloco = Buffer.alloc(4 * 1024 * 1024);
    for (let n = readSync(fd, bloco, 0, bloco.length, null); n > 0; n = readSync(fd, bloco, 0, bloco.length, null)) {
      h.update(bloco.subarray(0, n));
    }
  } finally {
    closeSync(fd);
  }
  return h.digest("hex");
}

/** Confere o cabeçalho do arquivo: extensão certa com conteúdo errado (binário renomeado) é recusada. */
const CABECALHOS: Record<string, (b: Buffer) => boolean> = {
  ".mp4": (b) => b.length >= 12 && b.subarray(4, 8).toString("latin1") === "ftyp",
  ".webp": (b) =>
    b.length >= 12 && b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
  ".png": (b) => b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  ".vtt": (b) => b.toString("utf8").replace(/^﻿/, "").startsWith("WEBVTT"),
  ".json": () => true,
};

function textosDe(valor: unknown, saida: string[] = []): string[] {
  if (typeof valor === "string") saida.push(valor);
  else if (Array.isArray(valor)) for (const v of valor) textosDe(v, saida);
  else if (valor && typeof valor === "object") {
    for (const [k, v] of Object.entries(valor)) {
      saida.push(k);
      textosDe(v, saida);
    }
  }
  return saida;
}

export function validarPacote(pasta: string, opcoes: OpcoesValidacao = {}): ResultadoValidacao {
  const erros: string[] = [];
  const termos = opcoes.termosLocais ?? [];
  const raiz = resolve(pasta);

  if (!existsSync(raiz) || !lstatSync(raiz).isDirectory()) {
    return { erros: [`pasta do pacote não encontrada: ${pasta}`], arquivos: [] };
  }

  const longo = ehPacoteLongo(raiz);

  // 1. Inventário: só nomes do contrato, extensões da lista, nada de subpasta nem link.
  const presentes = new Set<NomeArquivo>();
  for (const nome of readdirSync(raiz)) {
    const info = lstatSync(join(raiz, nome));
    if (info.isSymbolicLink()) erros.push(`${nome}: link simbólico não é aceito`);
    else if (info.isDirectory()) erros.push(`${nome}: subpasta fora do contrato`);
    else if (!EXTENSOES_PERMITIDAS.has(extname(nome).toLowerCase())) {
      erros.push(`${nome}: extensão não permitida (aceitas: ${[...EXTENSOES_PERMITIDAS].join(" ")})`);
    } else if (!ehNome(nome)) {
      erros.push(`${nome}: arquivo fora do contrato (aceitos: ${Object.keys(ARQUIVOS).join(", ")})`);
    } else presentes.add(nome);
  }

  // 2. Tamanho, cabeçalho e arquivo obrigatório.
  for (const [nome, regra] of Object.entries(ARQUIVOS) as [NomeArquivo, (typeof ARQUIVOS)[NomeArquivo]][]) {
    if (!presentes.has(nome)) {
      if (regra.obrigatorio) erros.push(`${nome}: obrigatório e ausente`);
      continue;
    }
    // Só o tamanho e o começo do arquivo: o mp4 de um pacote longo chega a 250 MB.
    const tamanho = statSync(join(raiz, nome)).size;
    if (tamanho === 0) erros.push(`${nome}: arquivo vazio`);
    const teto = nome === "video-720p.mp4" && longo ? TETOS_LONGO.videoBytes : "tetoBytes" in regra ? regra.tetoBytes : undefined;
    if (teto !== undefined && tamanho > teto) {
      erros.push(`${nome}: ${tamanho} bytes passa do teto de ${teto} bytes`);
    }
    const ext = extname(nome);
    const cabeca = ext === ".mp4" || ext === ".webp" || ext === ".png" ? lerInicio(join(raiz, nome), 16) : readFileSync(join(raiz, nome));
    if (!CABECALHOS[ext]?.(cabeca)) erros.push(`${nome}: cabeçalho não confere com a extensão`);
  }

  // 3. site.json: schema, coerência com a pasta e com os arquivos, linter de conteúdo.
  let site: SitePacote | undefined;
  if (presentes.has("site.json")) {
    const bruto = readFileSync(join(raiz, "site.json"), "utf8").replace(/^﻿/, "");
    let json: unknown;
    try {
      json = JSON.parse(bruto);
    } catch {
      erros.push("site.json: JSON inválido");
    }
    if (json !== undefined) {
      const lido = esquemaSite.safeParse(json);
      if (!lido.success) {
        for (const i of lido.error.issues) {
          const caminho = i.path.join(".") || "(raiz)";
          erros.push(`site.json: ${caminho}: ${i.message}`);
        }
      } else {
        site = lido.data;
        if (site.slug !== basename(raiz)) {
          erros.push(`site.json: slug "${site.slug}" tem de ser igual ao nome da pasta "${basename(raiz)}"`);
        }
        const temVideo = presentes.has("video-720p.mp4");
        if (temVideo && site.youtube_id) erros.push("site.json: youtube_id junto com video-720p.mp4 (escolha um)");
        if (!temVideo && !site.youtube_id) erros.push("site.json: falta video-720p.mp4 ou youtube_id");
        if (site.hospedagem === "release") {
          if (!temVideo) erros.push("site.json: pacote longo exige video-720p.mp4");
          if (!presentes.has("legenda.pt.vtt")) erros.push("legenda.pt.vtt: obrigatória em pacote longo");
          if (presentes.has("legenda.vtt")) erros.push("legenda.vtt: nome do pacote curto; no longo use legenda.pt.vtt e legenda.en.vtt");
          if (temVideo) {
            const bytes = statSync(join(raiz, "video-720p.mp4")).size;
            const bps = (bytes * 8) / site.duracao_s;
            if (bps > TETOS_LONGO.bitrateMedioBps) {
              erros.push(
                `video-720p.mp4: bitrate médio ${Math.round(bps)} bps (${bytes} bytes em ${site.duracao_s} s) passa do teto de ${TETOS_LONGO.bitrateMedioBps} bps`,
              );
            }
          }
        } else {
          if (temVideo && !presentes.has("legenda.vtt")) erros.push("legenda.vtt: obrigatória quando há vídeo");
          for (const n of ["legenda.pt.vtt", "legenda.en.vtt"] as const) {
            if (presentes.has(n)) erros.push(`${n}: só em pacote longo (hospedagem: "release")`);
          }
        }
      }
      for (const e of lintConteudo(textosDe(json).join("\n"), termos)) erros.push(`site.json: ${e}`);
    }
  }

  // 4. Legendas passam pelo mesmo linter.
  for (const nome of ["legenda.vtt", "legenda.pt.vtt", "legenda.en.vtt", "capitulos.vtt"] as const) {
    if (!presentes.has(nome)) continue;
    for (const e of lintConteudo(readFileSync(join(raiz, nome), "utf8"), termos)) erros.push(`${nome}: ${e}`);
  }

  return erros.length ? { erros, arquivos: [] } : { erros, site, arquivos: [...presentes] };
}

export interface OpcoesImportacao extends OpcoesValidacao {
  /** Pasta que recebe `<slug>/` (padrão do CLI: `public/midia`). */
  destino: string;
  /** Troca um slug já importado (reimportação da mesma peça). */
  substituir?: boolean;
  /** Pastas do pacote longo (ADR 011). Sem elas, um pacote longo é recusado. */
  longo?: DestinosLongo;
}

export interface DestinosLongo {
  /** Recebe `<slug>/` com pôster, legendas e a prévia local do mp4 (`public-pedro/midia-longa`). */
  destino: string;
  /** Conjunto de arquivos `<slug>.mp4` que o orquestrador sobe na release. */
  releaseDir: string;
  /** `src-pedro/conteudo/midia-longa.json`. */
  manifesto: string;
}

export interface ResultadoImportacao {
  erros: string[];
  slug?: string;
  copiados: NomeArquivo[];
}

export function importarPacote(pasta: string, opcoes: OpcoesImportacao): ResultadoImportacao {
  const v = validarPacote(pasta, opcoes);
  if (v.erros.length || !v.site) return { erros: v.erros, copiados: [] };
  if (v.site.hospedagem === "release") return importarLongo(resolve(pasta), v.site, v.arquivos, opcoes);

  const final = join(opcoes.destino, v.site.slug);
  if (existsSync(final) && !opcoes.substituir) {
    return { erros: [`public/midia/${v.site.slug} já existe (use --substituir para trocar)`], copiados: [] };
  }

  // Copia para uma pasta temporária irmã e só então renomeia: falha no meio não deixa pacote parcial.
  const temporaria = join(opcoes.destino, `.${v.site.slug}.importando`);
  try {
    mkdirSync(opcoes.destino, { recursive: true });
    rmSync(temporaria, { recursive: true, force: true });
    mkdirSync(temporaria);
    for (const nome of v.arquivos) cpSync(join(resolve(pasta), nome), join(temporaria, nome));
    if (existsSync(final)) rmSync(final, { recursive: true });
    renameSync(temporaria, final);
  } catch (e) {
    rmSync(temporaria, { recursive: true, force: true });
    return { erros: [`falha ao copiar: ${(e as Error).message}`], copiados: [] };
  }
  return { erros: [], slug: v.site.slug, copiados: v.arquivos };
}

/**
 * Pacote longo (ADR 011): pôster, legendas e a prévia do mp4 vão para `destino/<slug>/`; o mp4 também vai para o
 * conjunto da release (`releaseDir/<slug>.mp4`); o manifesto recebe a peça com bytes e sha256 do arquivo importado.
 */
function importarLongo(pasta: string, site: SitePacote, arquivos: NomeArquivo[], opcoes: OpcoesImportacao): ResultadoImportacao {
  const longo = opcoes.longo;
  if (!longo) return { erros: [`${site.slug}: pacote longo exige as pastas de destino do longo (public-pedro/midia-longa, conjunto da release e manifesto)`], copiados: [] };

  const final = join(longo.destino, site.slug);
  if (existsSync(final) && !opcoes.substituir) {
    return { erros: [`${site.slug} já existe em ${longo.destino} (use --substituir para trocar)`], copiados: [] };
  }

  const origemVideo = join(pasta, "video-720p.mp4");
  const bytes = statSync(origemVideo).size;
  const sha256 = sha256De(origemVideo);
  const legendas = (["pt", "en"] as const)
    .filter((i) => arquivos.includes(`legenda.${i}.vtt` as NomeArquivo))
    .map((idioma) => ({ idioma, src: caminhoServido(site.slug, `legenda.${idioma}.vtt`) }));
  const lido = existsSync(longo.manifesto)
    ? esquemaManifestoLongo.parse(JSON.parse(readFileSync(longo.manifesto, "utf8")))
    : manifestoVazio();
  let manifesto: ReturnType<typeof comPeca>;
  try {
    manifesto = comPeca(lido, {
      slug: site.slug,
      titulo: site.titulo,
      tipo: site.tipo,
      formato: site.formato as "16:9" | "9:16",
      duracao_s: site.duracao_s,
      data: site.data,
      aprovado_em: site.aprovado_em,
      bytes,
      sha256,
      url: urlDaRelease(site.slug),
      src: caminhoServido(site.slug, "video-720p.mp4"),
      poster: caminhoServido(site.slug, "poster.webp"),
      legendas,
      fatos: site.fatos,
    });
  } catch (e) {
    return { erros: [`manifesto: ${(e as Error).message}`], copiados: [] };
  }

  const temporaria = join(longo.destino, `.${site.slug}.importando`);
  try {
    mkdirSync(longo.destino, { recursive: true });
    rmSync(temporaria, { recursive: true, force: true });
    mkdirSync(temporaria);
    for (const nome of arquivos) {
      if (nome !== "site.json") cpSync(join(pasta, nome), join(temporaria, nome));
    }
    mkdirSync(longo.releaseDir, { recursive: true });
    cpSync(origemVideo, join(longo.releaseDir, `${site.slug}.mp4`));
    if (existsSync(final)) rmSync(final, { recursive: true });
    renameSync(temporaria, final);
    mkdirSync(dirname(longo.manifesto), { recursive: true });
    writeFileSync(longo.manifesto, `${JSON.stringify(manifesto, null, 2)}\n`);
  } catch (e) {
    rmSync(temporaria, { recursive: true, force: true });
    return { erros: [`falha ao copiar: ${(e as Error).message}`], copiados: [] };
  }
  return { erros: [], slug: site.slug, copiados: arquivos.filter((n) => n !== "site.json") };
}
