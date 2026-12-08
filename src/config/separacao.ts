/**
 * Separação Pedro × Ailow (Fase 6 da SPEC do subdomínio; docs/pedro/04-separacao-ailow.md).
 * O ailow.com.br é só a empresa; o que é pessoal vive em pedro.ailow.com.br. Tudo que liga os dois sites
 * (o link do bloco "Fundador", os ícones pessoais da home e os 301 das rotas pessoais) fica DESLIGADO enquanto
 * PEDRO_PUBLIC_LAUNCH for falso (regra 6 da SPEC: nenhum link do apex para o subdomínio antes do lançamento).
 * Teste: test/separacao-ailow.test.ts.
 */
import { PEDRO_PUBLIC_LAUNCH } from "../../src-pedro/config/lancamento";

export const PEDRO_URL = "https://pedro.ailow.com.br/";

export interface RotaPessoal {
  /** Rota do apex, sem barra final. */
  de: string;
  /** Destino absoluto no subdomínio. */
  para: string;
}

/**
 * Rotas pessoais do apex e o destino delas no subdomínio. `/pedro/entrevistas` não entra: já responde 301 para
 * `/na-tv/` (bloco V07 do nginx), que por sua vez passa a responder 301 para `/midia/` (dois saltos, sem regra nova).
 * Ficam de fora (decisão da EXECUTORA, ver o documento): a apresentação e o cartão de visita.
 */
export const ROTAS_PESSOAIS: readonly RotaPessoal[] = [
  { de: "/trajetoria", para: `${PEDRO_URL}trajetoria/` },
  { de: "/na-tv", para: `${PEDRO_URL}midia/` },
  { de: "/bio", para: PEDRO_URL },
];

/** Redirects 301 em vigor: nenhum antes do lançamento. */
export function redirectsAtivos(lancado: boolean = PEDRO_PUBLIC_LAUNCH): readonly RotaPessoal[] {
  return lancado ? ROTAS_PESSOAIS : [];
}

/** Link do bloco "Fundador" para o subdomínio; `null` antes do lançamento (o bloco fica sem link). */
export function linkFundador(lancado: boolean = PEDRO_PUBLIC_LAUNCH): string | null {
  return lancado ? PEDRO_URL : null;
}

/** Trecho do nginx com os 301 (cada rota com e sem barra final). Vazio antes do lançamento. */
export function nginxRedirects(lancado: boolean = PEDRO_PUBLIC_LAUNCH): string {
  return redirectsAtivos(lancado)
    .flatMap((r) =>
      [r.de, `${r.de}/`].map(
        (caminho) =>
          `location = ${caminho} {\n    include /etc/nginx/ailow/seguranca.conf;\n    return 301 ${r.para};\n}`,
      ),
    )
    .join("\n\n");
}

/** Comenta um bloco de texto linha a linha (`# `), com o recuo dado; linhas vazias viram `#`. */
export function comentar(texto: string, recuo: string): string {
  return texto
    .split("\n")
    .map((l) => (l === "" ? `${recuo}#` : `${recuo}# ${l}`))
    .join("\n");
}
