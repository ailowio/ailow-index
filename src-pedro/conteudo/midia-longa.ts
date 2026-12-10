import { esquemaManifestoLongo, type PecaLonga } from "../../src/midia/manifesto-longo";
import bruto from "./midia-longa.json";

/**
 * Mídia longa hospedada no próprio site (D-R3-01, ADR 011). O JSON é gravado por `npm run importar-midia` e
 * validado no import: manifesto inválido derruba o build e os testes. As páginas leem só daqui.
 */
export const manifestoLongo = esquemaManifestoLongo.parse(bruto);
export const pecasLongas: readonly PecaLonga[] = manifestoLongo.pecas;
export const pecaLonga = (slug: string): PecaLonga | undefined => pecasLongas.find((p) => p.slug === slug);
export type { PecaLonga };
