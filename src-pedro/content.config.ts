import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { esquemaPR } from "../src/changelog/esquemas";
import { esquemaCase, esquemaCv, esquemaHome, esquemaMidia, esquemaPara, esquemaTrajetoria } from "./conteudo/esquemas";

// Fonte única do diário (D-P08, ADR 006): o subdomínio lê as mesmas entradas do ailow.com.br e filtra por
// `visibilidade` (carregarFeed("pedro")).
//
// Conteúdo do Pedro (W6): Markdown com frontmatter em `content/pedro/` (raiz do repositório), uma coleção por
// formato fechado da W4. O id de cada entrada é o caminho sem `.md` ("cases/pulse-iot-industrial.pt"), para o
// idioma fazer parte da chave. `evidence.json`, `stack.pt.json` e `cv/variantes.json` não são coleções:
// `conteudo/dados.ts` lê e valida os três com os mesmos esquemas.
const conteudo = (pattern: string, schema: Parameters<typeof defineCollection>[0]["schema"]) =>
  defineCollection({
    loader: glob({ pattern, base: "./content/pedro", generateId: ({ entry }) => entry.replace(/\.md$/, "") }),
    schema,
  });

export const collections = {
  prs: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/prs" }),
    schema: esquemaPR,
  }),
  home: conteudo("home.*.md", esquemaHome),
  cases: conteudo("cases/*.md", esquemaCase),
  para: conteudo("para/*.md", esquemaPara),
  cv: conteudo("cv.*.md", esquemaCv),
  trajetoria: conteudo("trajetoria.*.md", esquemaTrajetoria),
  midia: conteudo("midia.*.md", esquemaMidia),
};
