import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { esquemaPR } from "../src/changelog/esquemas";

// Fonte única do diário (D-P08, ADR 006): o subdomínio lê as mesmas entradas do ailow.com.br e filtra por
// `visibilidade` (carregarFeed("pedro")). As coleções de conteúdo do Pedro (`content/pedro/`) entram na W6.
export const collections = {
  prs: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/prs" }),
    schema: esquemaPR,
  }),
};
