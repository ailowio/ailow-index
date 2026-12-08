# Execução da SPEC pedro.ailow.com.br (sessão EXECUTORA)

## Gate de leitura (harness §1), 2026-12-07 23:40

1. **Classificação:** nova feature de UI/front-end + conteúdo (feed do ADR 002) + mudança de deploy (labels do Traefik no `ops/stack/index.yaml`, aplicadas pelo pipeline existente). Também uma importação de fontes externas (vídeos públicos) que não vira regra.
2. **Tier:** A (o mesmo do app; site estático, sem dados de terceiros nem dinheiro). O subdomínio novo não muda o tier: é estático, sem formulário nem segredo.
3. **Regras aplicáveis:** TEST-01..08 (test-first nas regras novas: noindex, robots, filtro por `visibilidade`, selo de pendente), CODE-*, GIT-* (commits pequenos `pedro(<ws>): ...`, PR com template), CI-01 (`npm run verify`), SEC-01/05 (nada de `.env`; `.private/` fora do git; varredura de segredos), OPS-04/05 (deploy só pelo pipeline, rollback pela tag anterior), AUD-24/27/90 (evidência: PR, run do Deploy parado no Approve), ARQ/DOC (ADR para o subdomínio), IA-* (sanitizar transcrições; subagentes em Sonnet com regras duras), MC-* (lições da noite), UXM-* (mobile 360/390 px). Lições ativas consultadas: L-0002, L-0006, L-0012, L-0015, L-0017, L-0022, L-0024, L-0025, L-0026, L-0027, L-0051.
4. **Critérios de aceite mensuráveis:** os da seção 6 e os gates da Fase 9 da SPEC, em especial:
   - `npm run verify` verde; E2E/Playwright smoke sem erro de console; Lighthouse ≥ 90 em Performance e Acessibilidade na home do subdomínio.
   - HTML gerado do subdomínio: 0 ocorrências de `{{PREENCHER` cru; `<meta name="robots" content="noindex, nofollow">` em 100% das páginas; header `X-Robots-Tag: noindex, nofollow` no host `pedro.ailow.com.br`; `robots.txt` com `Disallow: /`.
   - 0 entradas com `revisao: "pendente"` (ou `verificacao: pendente`) renderizadas em produção.
   - "autodidata": ≤ 1 ocorrência em todo o HTML do subdomínio.
   - ailow.com.br: diff visual das páginas principais só nas entradas novas aprovadas do diário.
   - CV: PDF com ≤ 2 páginas, em PT e EN.
   - Deploy: workflow `Deploy` disparado e parado em `waiting` no Environment `producao` (não aprovar: L-0027).

## Árvore de trabalho encontrada (adendo, item 9)

- `docs/execucao/diario/ATUAL.md` modificado: duas entradas de documentação (candidatas 087 e 088). Trazem id de app da Meta e códigos de erro: **não** vão para o repositório público. Ficam como estão, fora dos commits desta noite.
- `docs/execucao/candidatas/085..088` (fora do git): avaliadas na Fase 0 como candidatas ao feed. 087/088 têm telefone e id de app: não publicáveis como estão.
