import evidenciasBrutas from "../../content/pedro/evidence.json";
import variantesBrutas from "../../content/pedro/cv/variantes.json";
import stackBruta from "../../content/pedro/stack.pt.json";
import { porId } from "../lib/evidencias";
import { esquemaEvidencias, esquemaStack, esquemaVariantes } from "./esquemas";

/** Os três arquivos JSON de conteúdo, validados no import: dado inválido derruba o build (e os testes). */
export const evidencias = esquemaEvidencias.parse(evidenciasBrutas);
export const evidenciaPorId = porId(evidencias);
export const stackNucleo = esquemaStack.parse(stackBruta);
export const variantesCv = esquemaVariantes.parse(variantesBrutas);
