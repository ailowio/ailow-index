// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import { hastPreencher } from "./src-pedro/lib/hast-preencher.ts";
import { midiaPedro } from "./scripts/integracao-midia-pedro.mjs";

// Segundo build (D-P01): pedro.ailow.com.br, estático, na mesma imagem do ailow.com.br.
// Pastas próprias para não colidir com o build do apex (cache do content layer em cacheDir separado, R9).
// Uso: `astro build --config astro.pedro.config.mjs` (script `build:pedro`).
export default defineConfig({
  site: "https://pedro.ailow.com.br",
  output: "static",
  trailingSlash: "ignore",
  srcDir: "./src-pedro",
  outDir: "./dist-pedro",
  publicDir: "./public-pedro",
  cacheDir: "./node_modules/.astro-pedro",
  build: { format: "directory" },
  // D-R05: vídeos, legendas e pôsteres do pacote da bancada (public/midia, public/entrevistas) vão para o dist-pedro
  // no build, só os que o conteúdo cita, sem duplicar no git. O dev serve os mesmos arquivos.
  integrations: [midiaPedro()],
  // D-P07: `{{PREENCHER: ...}}` em corpos Markdown vira o selo "pendente". Astro 7: o processador padrão é o
  // Sätteri, cujos plugins são hast (`markdown.rehypePlugins` exige o `unified`, não instalado).
  // `@astrojs/markdown-satteri` vem com o `astro` 7.4.12 (^0.4.10); declarado em devDependencies (0.4.10 exata)
  // porque este arquivo o importa direto.
  markdown: { processor: satteri({ hastPlugins: [hastPreencher] }) },
});
