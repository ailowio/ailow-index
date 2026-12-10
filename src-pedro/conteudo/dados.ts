import certificadosBrutos from "../../content/pedro/certificados.json";
import capacitacoesBrutas from "../../content/pedro/cv/capacitacoes.json";
import destaquesCvBrutos from "../../content/pedro/cv/destaques.json";
import variantesBrutas from "../../content/pedro/cv/variantes.json";
import evidenciasBrutas from "../../content/pedro/evidence.json";
import stackBrutaEn from "../../content/pedro/stack.en.json";
import stackBruta from "../../content/pedro/stack.pt.json";
import { porId } from "../lib/evidencias";
import {
  esquemaCapacitacoes,
  esquemaCertificados,
  esquemaDestaquesCv,
  esquemaEvidencias,
  esquemaStack,
  esquemaVariantes,
} from "./esquemas";

/** Os arquivos JSON de conteúdo, validados no import: dado inválido derruba o build (e os testes). */
export const evidencias = esquemaEvidencias.parse(evidenciasBrutas);
export const evidenciaPorId = porId(evidencias);
export const stackNucleo = esquemaStack.parse(stackBruta);
export const stackNucleoEn = esquemaStack.parse(stackBrutaEn);
export const variantesCv = esquemaVariantes.parse(variantesBrutas);
export const certificados = esquemaCertificados.parse(certificadosBrutos);
/** Rodada 3 (Q20, Q10): cursos e capacitações fora do LinkedIn e os números do topo do CV. */
export const capacitacoes = esquemaCapacitacoes.parse(capacitacoesBrutas);
export const destaquesCv = esquemaDestaquesCv.parse(destaquesCvBrutos);
