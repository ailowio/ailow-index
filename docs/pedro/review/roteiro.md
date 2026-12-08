# Roteiro da revisão independente (PLANEJADORA)

Disparo: `.state/gate.request`. Saída: `review/revisao-deploy.md` + `.state/gate.response` (`APROVADO` ou `REPROVADO: <motivos>`).
A revisora não executa git de escrita nem build na árvore da EXECUTORA: lê o PR (`gh pr view/diff/checks`) e constrói num **clone descartável** em `D:/apps/_scratch/revisao-pedro` (fora do repositório; apagado ao final só o que ela criou).

1. **CI:** `gh pr checks <n>`: `verify`, `e2e`, `imagem`, `seguranca-sca`, `seguranca-segredos`, `seguranca-sast` verdes (+ `lighthouse`).
2. **Diff (regras 4, 5, 8, 9):** `gh pr diff <n>` lido inteiro nas partes de conteúdo e infra:
   - `ops/stack/index.yaml`: routers `ailow-index`/`ailow-index-www` com texto idêntico; só `ailow-index-pedro*` novos, `Host(\`pedro.ailow.com.br\`)`; middleware `X-Robots-Tag`.
   - `ops/web/*.conf`: `server` atual intacto (só `default_server`); `server` pedro com `X-Robots-Tag` em toda `location`.
   - Nenhum teste existente com expectativa alterada (`git diff main -- test e2e` só com acréscimos, salvo decisão registrada de teste de conteúdo).
   - `src/content/prs/` novos: sem id, IP, cliente da Copel, financeiro, família; `confirmado` só com prova.
   - Nada de `.private/`, `.state/`, `.jsonl`, `.vscdb` no diff; gitleaks no clone.
3. **Renderizado:** `node docs/pedro/review/varredura.mjs dist-pedro dist` no clone (noindex 100%, 0 PREENCHER, autodidata ≤ 1, robots `Disallow: /`, sem sitemap, PDFs ≤ 2 páginas, 0 padrão sensível).
4. **ailow.com.br inalterado:** `diff -rq` do `dist/` da `main` × do PR (no clone) — só diário novo, versão e derivados.
5. **Relatórios da EXECUTORA:** `qa/`, `screenshots/`, `deploy/baseline.md` (mascarado), `PENDENCIAS.md`.
6. **Contra os gates 1–9 do PLANO §5.** Qualquer gate vermelho ⇒ `REPROVADO` com motivo acionável.
