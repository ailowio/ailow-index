// Importa um pacote da bancada para public/midia/<slug>/ (ADR 008, V05).
// Uso: npm run importar-midia -- <pasta-do-pacote> [--substituir] [--destino <pasta>]
//        [--destino-longo <pasta>] [--release-dir <pasta>] [--manifesto <arquivo>]
// Pacote longo (`hospedagem: "release"`, ADR 011): pôster e legendas vão para --destino-longo
// (padrão public-pedro/midia-longa), o mp4 para --release-dir (padrão D:/apps/_scratch/midia-longa-release)
// e o manifesto src-pedro/conteudo/midia-longa.json recebe a peça com bytes e sha256.
// Sai com 0 (importado), 1 (pacote recusado, nada copiado) ou 2 (uso incorreto).
import { resolve } from "node:path";
import { carregarTermosLocais } from "../src/changelog/carregar-termos.ts";
import { importarPacote } from "../src/midia/validar.ts";

const args = process.argv.slice(2);
const COM_VALOR = ["--destino", "--destino-longo", "--release-dir", "--manifesto"];
const substituir = args.includes("--substituir");
const valor = (flag: string, padrao: string) => {
  const i = args.indexOf(flag);
  return resolve(i >= 0 && args[i + 1] ? args[i + 1] : padrao);
};
const destino = valor("--destino", "public/midia");
const longo = {
  destino: valor("--destino-longo", "public-pedro/midia-longa"),
  releaseDir: valor("--release-dir", "D:/apps/_scratch/midia-longa-release"),
  manifesto: valor("--manifesto", "src-pedro/conteudo/midia-longa.json"),
};
const pasta = args.find((a, i) => !a.startsWith("--") && !COM_VALOR.includes(args[i - 1] ?? ""));

if (!pasta) {
  console.error("uso: npm run importar-midia -- <pasta-do-pacote> [--substituir] [--destino <pasta>] [--destino-longo <pasta>] [--release-dir <pasta>] [--manifesto <arquivo>]");
  process.exit(2);
}

const r = importarPacote(pasta, { destino, substituir, longo, termosLocais: carregarTermosLocais() });
if (r.erros.length) {
  console.error(`pacote RECUSADO (nada foi copiado): ${pasta}`);
  for (const e of r.erros) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`pacote importado: ${r.slug} (${r.copiados.length} arquivos)`);
console.log("próximo passo: abrir PR com a importação (é a evidência da interface I-13).");
