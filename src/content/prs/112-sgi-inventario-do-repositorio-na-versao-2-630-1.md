---
numero: 112
titulo: "docs(sgi): inventário do repositório na versão 2.630.1"
data: "2026-12"
estado: merged
ferramentas: [react, vite, typescript, ant-design, tailwind, shadcn, supabase, deno, playwright, vitest, github-actions]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { privada: "repositório privado do SGI conferido em 10/12/2026 pela API do GitHub: package.json, README, CHANGELOG, pastas de funções e de migrações e workflow de qualidade; versão 2.630.1 de 27/11/2026" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Em 10 de dezembro de 2026 conferi o que o repositório do SGI tem de fato, na versão 2.630.1 (27/11/2026), para o site não depender de memória.

Front-end: React 18 com Vite 5 e TypeScript 5.8; Ant Design 6 com ProComponents nos módulos v2 e Tailwind com componentes Radix (estilo shadcn/ui) nos demais; TanStack Query, React Hook Form com Zod, Recharts e dnd-kit. O README lista 12 módulos v2 mais o Agente SGI.

Back-end: 99 Edge Functions em Deno (22 de NF-e pelo Brasil NFe, 19 do Asaas, 5 do banco C6) e mais de 600 migrações SQL.

Qualidade: o workflow de CI roda lint sem nenhum aviso, checagem de tipos, testes com Vitest e uma checagem de tipos própria das Edge Functions; os testes de navegador em modo tablet usam Playwright.

É um inventário do repositório, não uma medida de uso. O número de 12 módulos é do README; em outubro eram dez (entrada #69).
