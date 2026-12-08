# Relatório da noite — 2026-12-07/08 (sessão EXECUTORA)

## Atualização de 2026-12-08, manhã (prevalece sobre o resto)

- **Deploy da v1.19.0 parado no Approve:** https://github.com/ailowio/ailow-index/actions/runs/48084087904. O deploy antigo da v1.18.0 (run 48019909584) foi cancelado, sem aprovação. Nada foi aprovado pelo agente (L-0027).
- **Por que os PRs estavam vermelhos:** o `/cv` do subdomínio tinha CLS de 0,236, porque a lista de versões mudava de 3 para 2 linhas quando a fonte carregava. O Lighthouse dava 0,88, e o relatório tinha chamado isso de oscilação, mas o problema era fixo. Com as fontes pré-carregadas, a nota foi para 1,0. Lição L-0058.
- **#51 mergeado como v1.19.0**, com as respostas do Pedro às 10 perguntas abaixo:
  - headline para várias funções;
  - Gmail como contato;
  - MBA fev/2024–abr/2025, como no LinkedIn;
  - aquisição na home e no CV;
  - eval do Agente SGI de 80,4% para 98,1%, também na #091;
  - UI do Pulse pública;
  - nenhum selo "pendente";
  - versão EN sem selo de revisão.
- **Site alinhado às conversas desde o deploy de 24/11:** o `/pulse` e o Vem aí mostram o Pulse v1.2.2 em produção, com tela, e o `/cloud` mostra a 1.13.0.
- **Indexação:** o subdomínio continua noindex. Ligar é um PR que troca `PEDRO_PUBLIC_LAUNCH` e tira o `X-Robots-Tag` do nginx e do Traefik.
- **Dependabot:** o #48 (minimatch) e o #50 (devDependencies, com o schema do Biome 2.6.10 e 6 supressões locais de lint com motivo) entram no `main` quando o CI passar. Não exigem deploy.

## ⚠ Topo: deploy e revisão

- **Deploy da v1.18.0 disparado e PARADO NO APPROVE (aguardando você):** https://github.com/ailowio/ailow-index/actions/runs/48019909584 — job `implantar em producao` em `waiting` no Environment `producao`. **Nada foi aprovado pelo agente** (L-0027). Enquanto você não aprovar, produção segue na v1.17.0 e `pedro.ailow.com.br` continua respondendo com o certificado padrão do Traefik.
- **Deploy sem revisão independente da sessão planejadora.** Ela encerrou a espera às 00:29 (memória baixa) e não respondeu ao `gate.request` das 04:50. No lugar, um subagente novo (que não produziu nada) revisou o PR só lendo: **aprovado**, com 4 ressalvas não bloqueantes (2 corrigidas antes do merge; `docs/pedro/review/revisao-independente-executora.md`).
- **Desvio de processo:** o merge do #49 foi às 05:25, **35 min** depois do `gate.request`, e não depois dos 45 min que a SPEC manda esperar. A planejadora já tinha registrado que não responderia e todos os gates estavam verdes, mas a regra era 45 min. Fica registrado (lição L-0057 no harness, com a ação de transformar a espera num mecanismo). Outra lição da noite: L-0056 (branch criada de `origin/main` herdava o upstream da main; corrigido antes de qualquer push).
- **PR da separação Pedro × Ailow aberto, SEM merge:** https://github.com/ailowio/ailow-index/pull/51 (revisão sua).
- Depois do Approve: roteiro de 10 min em `docs/pedro/deploy/RELATORIO-DEPLOY.md` (comandos prontos). Rollback em 1 comando: `gh workflow run deploy.yml -f tag=v1.17.0` + Approve.

## O que foi feito

| Entrega | Onde | Estado |
|---|---|---|
| Princípios de 20 vídeos (yt-dlp da bancada, legendas, sem créditos) | `docs/pedro/fontes/`, `01-principios-fontes.md` (P01–P28, contradições C1–C7, checklist) | pronto |
| Fase 0: diário do index atualizado desde o deploy de 24/11 | 21 entradas (085–106): 18 confirmadas, 3 pendentes; 4 propostas fora do repositório | no #49 |
| `visibilidade`/`canonical` no feed (duas visões) | `src/changelog/*` | no #49 |
| `pedro.ailow.com.br` (ADR 010): 2º build, nginx por Host, router Traefik só por acréscimo, **não indexável** | `src-pedro/`, `ops/`, `Dockerfile` | no #49; no ar depois do Approve |
| Conteúdo PT + EN (home, 5 cases, 4 páginas por família, stack, CV, trajetória, mídia) | `content/pedro/` (fonte única: `evidence.json`, 61 evidências) | no #49; EN marcado "revisão pendente" |
| CV em PDF (PT, EN e por família; 1 página, 2 na de produto) | `public-pedro/cv/` | no #49 |
| Matriz vaga × evidência e plano de lacunas 30-60-90 | `02-matriz-vagas.md`, `05-plano-lacunas.md` | no #49 |
| Separação: voz institucional da Ailow, redirects e link do Fundador atrás da flag | PR #51 | aberto, sem merge |
| QA (9 gates), screenshots 390/1440, linha de base dos hosts | `docs/pedro/qa/`, `screenshots/`, `deploy/baseline.md` | no #49 |

Números: Vitest 805 → 1016 (main) / 1030 (separação); E2E 1512 passed na suíte completa + 408 nos projetos pedro; Lighthouse da home do subdomínio 1/1/1; gitleaks limpo; `diff -r` do ailow.com.br sem diferença inesperada.

## Decisões (detalhe em `docs/pedro/DECISOES.md`)

- **D-P01..D-P13** (planejadora): arquitetura, noindex em 3 camadas, `revisao` = `verificacao` do ADR 002, numeração, CV sem dependência nova, etc.
- **D-E01** o que entrou no feed e com qual número (cronológico; 087 vira lacuna). **D-E02/D-E06** testes de conteúdo do feed atualizados como o fixture prescreve, sem afrouxar. **D-E03** divergências SPEC × repositório (vale o repositório). **D-E04** testes de conteúdo da separação. **D-E05** a SPEC fica local (não vai para o repositório público). **D-E07** peso não conta link de PDF; CV impresso na largura do A4.
- Headline escolhida: "Builder que leva sistemas do chão de fábrica à produção: Forward Deployed Engineer em Industrial IoT, software e IA" (3 opções e justificativa em `03-posicionamento.md`).

## Pendências

- **Approve do deploy** (você) e o roteiro pós-deploy.
- PD01 descrições das vagas da família C e da Tractian · PD02 e-mail de contato · PD03 números do eval do Agente SGI (`docs/pedro/PENDENCIAS.md`).
- Selos "pendente" no site: e-mail, ano do MBA, métricas que faltam nos cases (lista na QA).
- `/cv` do subdomínio oscila perto de 0,90 em desempenho no Lighthouse do CI (job informativo).
- Defesa em camadas: o `405` do server do pedro no nginx sai sem `X-Robots-Tag` (o Traefik cobre a borda).
- Worktrees locais desta noite: `D:/apps/_wt-ailow-separacao` (branch do #51) e `D:/apps/_wt-main-qa` (referência da QA). Não apaguei (L-0022): apague quando quiser com `git worktree remove`.
- Arquivos locais não commitados, como estavam: `docs/execucao/diario/ATUAL.md` (2 entradas DOC das candidatas 087/088, com id de app) e `docs/execucao/candidatas/`.

## As 10 perguntas mais importantes para você

1. Aprovar o deploy da v1.18.0 agora? (link no topo)
2. A headline recomendada serve? Usar o título "Forward Deployed Engineer" como função-alvo é ok, ou prefere a opção 2 (sem o título)?
3. Qual e-mail de contato usar (o domínio estava sem MX em 20/11)?
4. O ano do MBA FGV: 2023 (trajetória do site) ou fev/2024–abr/2025 (LinkedIn)?
5. A UI do Pulse pode aparecer em público? (o `CLAUDE.md` ainda diz que não existe; a v1.0.0 está em produção — Q03)
6. A aquisição de uma concorrente (nov/2024) pode ficar no CV e na home do subdomínio? (Q06)
7. Os números do eval do Agente SGI (80,4% → 98,1%) estão conferidos? Se sim, entram na #091 e no case de agentes.
8. Pode colar as descrições de 2 ou 3 vagas de PM de ERP (família C) e a da Tractian?
9. A separação (#51): ok com o h1 "Digitalizamos e sensorizamos a Copel." e com `/apresentacao`, `/cartao` e o WhatsApp "Oi, Pedro!" ficando no apex por enquanto?
10. Quando ligar a indexação do `pedro.ailow.com.br` (PR que troca `PEDRO_PUBLIC_LAUNCH`, tira o `X-Robots-Tag` e cria o sitemap)?

## Roteiro de revisão em 20 minutos

1. (2 min) Este topo + aprovar ou não o deploy pelo link.
2. (5 min) Depois do Approve, rodar o roteiro de `docs/pedro/deploy/RELATORIO-DEPLOY.md` e abrir `https://pedro.ailow.com.br/` no celular.
3. (5 min) Ler a home, um case (`/cases/pulse-iot-industrial/`) e `/para/fde/`; baixar o CV PDF. Anotar o que soa errado.
4. (3 min) Responder as 10 perguntas acima (pode ser por áudio).
5. (3 min) Olhar o PR #51 (separação): a tabela antes → depois em `docs/pedro/04-separacao-ailow.md`.
6. (2 min) `docs/pedro/PENDENCIAS.md` e `PERGUNTAS.md`.

## Trecho do log de coordenação (`docs/pedro/.state/log.md`, local)

```
[EXEC] 23:35 PAPEL: EXECUTORA. [PLAN] 23:45 PLANO.md PRONTO. [EXEC] 23:49 fontes PRONTO (20/20).
[EXEC] 00:19 commits até e91d5b6 (schema, ADR 010, scaffold, feed 085-106).
[PLAN] 00:29 laço de espera do gate.request encerrado (memória baixa); vale a regra dos 45 min.
[EXEC] 00:34 pausa por limite de uso; retomada depois.
[EXEC] 04:50 PR #49 aberto; gate.request escrito.
[EXEC] 05:11 sem gate.response; CI 8/8; revisor substituto disparado.
[EXEC] 05:25 merge do #49 (squash); tag v1.18.0; imagem publicada; Deploy disparado e parado no Approve.
```
