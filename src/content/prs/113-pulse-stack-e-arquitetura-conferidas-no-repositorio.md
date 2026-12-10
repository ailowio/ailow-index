---
numero: 113
titulo: "docs(pulse): stack e arquitetura conferidas no repositório (4 serviços, 4 pacotes, 13 ADRs)"
data: "2026-12"
estado: merged
ferramentas: [typescript, fastify, zod, react, mantine, vite, postgres, rls, mqtt, pwa, playwright, k6]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { privada: "repositório privado do Ailow Pulse conferido em 10/12/2026: package.json de cada app, README, pasta de ADRs de 001 a 013, CHANGELOG até a v1.2.2 de 02/12/2026 e documento de desempenho" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 10 de dezembro de 2026 conferi a stack do Pulse no repositório. É um monorepo com quatro serviços (API, conector MQTT, worker e web) e quatro pacotes (contratos, regras de domínio, acesso ao banco e simulador de gateway), em Node 22 e TypeScript, com 13 ADRs.

A API é Fastify 5 com Zod 4 e OpenAPI 3.1, Postgres 18 com RLS forçada e a camada bruta particionada por mês, e tempo real por SSE alimentado por LISTEN/NOTIFY (ADR 004). O conector só insere no bruto e guarda um spool em disco se o banco cair; a regra do ADR 002 é que a coleta nunca depende do processamento. O worker calcula os estados e a produção por camadas. O web é um PWA em React 19, Mantine 9 e Vite, e os testes usam Vitest, Playwright e k6. O coletor antigo, em Python, ficou numa pasta de legado.

O documento de desempenho registra as medições de carga com 300 máquinas simuladas, incluindo a rodada que reprovou antes da correção. Não conferi o estado do corte do coletor antigo.
