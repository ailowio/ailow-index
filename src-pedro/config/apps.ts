import { appPorId } from "../../src/config/apps";
import type { Idioma } from "./site";
import { caminho } from "./rotas";
import { UI } from "../conteudo/ui";

/**
 * Fonte única dos 6 "apps" do subdomínio (T05/P10): a grade da home e a faixa das páginas internas leem daqui.
 * Glifo = miolo de um SVG 24x24 de traço com quina reta, o mesmo desenho do apex (src/config/apps.ts); os de Cases, CV,
 * Stack e SGI são novos, no mesmo traço.
 */
type ChaveRotulo = "cases" | "cv" | "stack" | "diario" | "trajetoria" | "midia";

interface AppPedro {
  id: string;
  rota: string;
  rotulo: ChaveRotulo;
  glifo: string;
}

const doApex = (id: string): string => {
  const g = appPorId(id).glifo;
  if (g === null) throw new Error(`glifo ausente: ${id}`);
  return g;
};

export const APPS_PEDRO: readonly AppPedro[] = [
  { id: "cases", rota: "cases", rotulo: "cases", glifo: '<rect x="3" y="7" width="18" height="13"/><path d="M9 7V4h6v3M3 13h18"/>' },
  { id: "cv", rota: "cv", rotulo: "cv", glifo: '<path d="M5 2.5h10l4 4v15H5z"/><path d="M8 8h4M8 12h8M8 16h8"/>' },
  { id: "stack", rota: "stack", rotulo: "stack", glifo: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>' },
  { id: "diario", rota: "diario", rotulo: "diario", glifo: doApex("pedro") },
  { id: "trajetoria", rota: "trajetoria", rotulo: "trajetoria", glifo: doApex("trajetoria") },
  // Mídia = a escada da Na TV e as palestras: o glifo é o microfone da Na TV do apex.
  { id: "midia", rota: "midia", rotulo: "midia", glifo: doApex("entrevistas") },
];

/** Glifos dos cartões de prova da home (A06): cloud e pulse são os do apex; SGI é novo (módulos de um ERP). */
export const GLIFOS_PROVA = {
  cloud: doApex("cloud"),
  pulse: doApex("pulse"),
  sgi: '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 9v12"/>',
} as const;
export type IconeProva = keyof typeof GLIFOS_PROVA;

export interface AppResolvido {
  id: string;
  href: string;
  rotulo: string;
  glifo: string;
  /** "page" na própria página, "true" numa subpágina da seção, ausente nas demais. */
  atual?: "page" | "true";
}

/** Os 6 apps no idioma pedido, com a página atual marcada (`pathname` com ou sem barra final). */
export const appsResolvidos = (idioma: Idioma, pathname: string): AppResolvido[] => {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return APPS_PEDRO.map((a) => {
    const href = caminho(idioma, a.rota);
    const atual = p === href ? "page" : p.startsWith(href) ? "true" : undefined;
    return { id: a.id, href, rotulo: UI[idioma][a.rotulo], glifo: a.glifo, atual };
  });
};
