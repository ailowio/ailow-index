/**
 * Os 6 "apps" da tela inicial (ADR 003, D1 = B). Ordem = ordem da grade.
 * `glifo`: miolo de um SVG 24x24 (traço, quina reta, como o Pulso); `null` = usa a logo oficial em máscara.
 */
export interface AppDoSite {
  id: string;
  rotulo: string;
  rota: string;
  /** Título curto da página interna. */
  titulo: string;
  glifo: string | null;
  /**
   * Fase 6 (separação Pedro × Ailow): rota pessoal, que vai para o subdomínio pessoal. Segue na grade enquanto o
   * lançamento do subdomínio estiver desligado; sai dela quando ele for ligado (`appsDaHome`).
   */
  pessoal?: boolean;
}

export const APPS: readonly AppDoSite[] = [
  {
    id: "pedro",
    // V09 · 2026-11-20 · ADR 007 item 3: o feed se chama "Diário de obra"; a URL /pedro não muda. No ícone, "Diário"
    // (uma palavra, como os outros rótulos da grade: não quebra em 2 linhas em 360 px e o link "Diário de obra"
    // abaixo das portas segue único, E2E v02-home).
    rotulo: "Diário",
    rota: "/pedro",
    titulo: "Diário de obra",
    glifo:
      '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 7.5v9M6 12h9.5"/>',
  },
  {
    // V18 · 2026-11-23 · pedido do Pedro ("mais um quadradinho"): a Trajetória entra na grade, ao lado do Diário de
    // obra (a grade segue com 3 colunas, UXM-10; o 7º ícone abre a 3ª fileira). O glifo é o caminho em degraus, do
    // ponto de partida ao ponto de hoje.
    id: "trajetoria",
    rotulo: "Trajetória",
    rota: "/trajetoria",
    titulo: "Trajetória",
    pessoal: true,
    glifo: '<circle cx="5" cy="19" r="2.5"/><path d="M7.5 19H15v-7H9V5h7.5"/><circle cx="19" cy="5" r="2.5"/>',
  },
  {
    id: "entrevistas",
    // V07 · 2026-11-20 · ADR 007 item 5: o ícone de entrevista abre /na-tv (a rota antiga responde 301).
    rotulo: "Na TV",
    rota: "/na-tv",
    titulo: "Na TV",
    pessoal: true,
    glifo:
      '<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7"/>',
  },
  { id: "pulse", rotulo: "Pulse", rota: "/pulse", titulo: "Pulse", glifo: '<path d="M2 12h5l3-8 4 16 3-8h5"/>' },
  {
    id: "cloud",
    rotulo: "Cloud",
    rota: "/cloud",
    titulo: "Cloud",
    glifo: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
  },
  { id: "sobre", rotulo: "Ailow", rota: "/sobre", titulo: "Ailow", glifo: null },
  {
    id: "contato",
    rotulo: "Contato",
    rota: "/apresentacao",
    titulo: "Contato",
    glifo: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  },
];

/** Ícones da grade da home. Com o subdomínio lançado, os pessoais (Trajetória, Na TV) saem: moram no subdomínio. */
export const appsDaHome = (lancado: boolean): readonly AppDoSite[] => APPS.filter((a) => !(lancado && a.pessoal));

/**
 * V02 (ADR 007 item 1): as duas portas da home, de mesmo peso. Não entram na grade de apps; o selo da página
 * de destino usa o mesmo glifo e o mesmo view-transition-name (a porta "abre" como um app).
 */
export interface PortaDoSite extends AppDoSite {
  /** O que a pessoa quer fazer (título da porta). */
  chamada: string;
  /** Uma linha: a oferta, com as palavras já publicadas no site. */
  oferta: string;
}

export const PORTAS: readonly PortaDoSite[] = [
  {
    id: "consultoria",
    rotulo: "Consultoria",
    rota: "/consultoria",
    titulo: "Consultoria",
    chamada: "Fazer na minha empresa",
    oferta: "Consultoria sob medida",
    glifo: '<path d="M3 21V10l6 4V10l6 4V4h6v17z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  },
  {
    id: "educacao",
    rotulo: "Educação",
    rota: "/educacao",
    titulo: "Educação",
    chamada: "Levar para minha instituição",
    oferta: "Cursos de IA",
    glifo: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  },
];

/**
 * V08 (ADR 007 item 5): seções com página própria que não entram na home (a grade fica com 6 apps e a tela de
 * 360x640 da V02 não muda). Chegam pelo Diário de obra e pela /na-tv. O glifo é um quadro com a linha de pulso.
 */
export const SECOES: readonly AppDoSite[] = [
  {
    id: "chao-de-fabrica",
    rotulo: "Chão de Fábrica",
    rota: "/chao-de-fabrica",
    titulo: "Chão de Fábrica",
    glifo: '<rect x="4" y="2.5" width="16" height="19"/><path d="M4 12h4l2-4 3 8 2-4h5"/>',
  },
  {
    // V12 (ADR 007 item 5): o quadro Vem aí. Chega pelo Diário de obra e pelo /pulse; a home não muda.
    // O glifo é a torre de luz (andon): três lâmpadas empilhadas sobre a base.
    id: "vem-ai",
    rotulo: "Vem aí",
    rota: "/vem-ai",
    titulo: "Vem aí",
    glifo: '<rect x="8" y="2.5" width="8" height="5"/><rect x="8" y="7.5" width="8" height="5"/><rect x="8" y="12.5" width="8" height="5"/><path d="M12 17.5v3M6 21h12"/>',
  },
  {
    // V14 (ADR 007 item 5): IA no seu negócio, por setor. Chega pela escada da /consultoria e da /educacao; a home
    // não muda. O glifo é a escada de três degraus com a seta subindo.
    id: "ia-no-seu-negocio",
    rotulo: "IA no seu negócio",
    rota: "/ia-no-seu-negocio",
    // No cabeçalho, "IA no seu negócio" (226 px) e "IA no negócio" (173 px) cortam em 360 px (164 px livres; E2E
    // v14); o nome inteiro fica no topo da página.
    titulo: "IA por setor",
    glifo: '<path d="M2.5 21.5h6v-6h6v-6h7"/><path d="M16 2.5h5.5V8M21.5 2.5l-6 6"/>',
  },
  {
    // V16 (2026-11-24): "Como este site é feito", os portões de qualidade com link para o código. Chega pelo /sobre;
    // a home não muda. O glifo é o portão: duas colunas e a barra que sobe.
    id: "como-e-feito",
    rotulo: "Como é feito",
    rota: "/como-e-feito",
    titulo: "Como é feito",
    glifo: '<path d="M4 21V4h3v17M17 21V4h3v17"/><path d="M7 8h10M7 14h10"/>',
  },
];

export const appPorId = (id: string): AppDoSite => {
  const app = [...APPS, ...PORTAS, ...SECOES].find((a) => a.id === id);
  if (!app) throw new Error(`app desconhecido: ${id}`);
  return app;
};
