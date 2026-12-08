// Build isolado do subdomínio, usado por test/pedro/build-pedro.test.ts: outDir e cacheDir próprios
// (nada de dist-pedro/ nem cache compartilhado no meio do `npm test`).
// Variáveis (só de teste): PEDRO_OUT_DIR e PEDRO_CACHE_DIR.
import { build } from "astro";

const outDir = process.env.PEDRO_OUT_DIR;
const cacheDir = process.env.PEDRO_CACHE_DIR;
if (!outDir || !cacheDir) {
  console.error("build-pedro-teste: defina PEDRO_OUT_DIR e PEDRO_CACHE_DIR");
  process.exit(2);
}

try {
  await build({ root: process.cwd(), configFile: "astro.pedro.config.mjs", outDir, cacheDir, logLevel: "info" });
} catch (erro) {
  console.error(erro instanceof Error ? erro.message : String(erro));
  process.exit(1);
}
