# 00 · Ingestão da Fase 0 (feed do ailow-index)

Relatório do `pedro-ingestor`, tarefa W0 do PLANO. Janela: desde 2026-11-24T04:46Z. Nada aqui é conteúdo de conversa: só contagens, decisões e pendências.

## 0. Decisão final da EXECUTORA (revisão Opus, 2026-12-08) — prevalece sobre a numeração abaixo

As seções 1 a 7 usam a numeração das **propostas** (085–109). Depois da revisão (`DECISOES.md`, D-E01), entraram em `src/content/prs/` com numeração cronológica (a `data` não pode decrescer):

| Proposta | Publicada como | Data | Verificação |
|---|---|---|---|
| 085, 086 | 085, 086 | 2026-11 | confirmado |
| 105 (Lighthouse, reescrita com fatos do diário V16) | 088 | 2026-11 | confirmado (PR #45 público) |
| 089, 090, 091 (sem os números do eval), 092, 093 | 089–093 | 2026-11 | confirmado |
| 095, 096 | 094, 095 | 2026-11 | confirmado |
| 099 | 096 | 2026-11 | confirmado |
| 104 | 097 | 2026-11 | confirmado |
| 107, 108 | 098, 099 | 2026-11 | pendente |
| 097, 098 | 100, 101 | 2026-12 | confirmado |
| 100, 101, 102 | 102, 103, 104 | 2026-12 | confirmado |
| 103 | 105 | 2026-12 | confirmado |
| 088 (coexistência WhatsApp) | 106 | 2026-12 | pendente |
| 087, 094, 106, 109 | **fora do repositório** | — | processo; financeiro da Copel (regra 5); postura de segurança da VPS; material de curso de terceiros |

A lacuna em 087 é permitida pelo ADR 002 (números nunca publicados).

## 1. Fontes lidas

Só digests já mascarados em `.private/ingestao/` (a extração dos `.jsonl`, `.vscdb` e do SQLite do Cursor foi feita antes, por outra tarefa; esta não leu nenhum deles).

| Fonte | Volume | Uso |
|---|---|---|
| `git-log.md` (`git log --all`) | 4 repositórios, 349 commits: SGI 33, raiz `apps` 8, Cloud 209, Pulse 99 | **prova** |
| `claude--*.md` | 6 arquivos, 37 sessões do Claude Code, agrupadas por projeto | contexto e decisões |
| `cursor---.md` | 90 conversas do Cursor, sem mapeamento de pasta (repositório deduzido pelo conteúdo) | contexto e decisões |

Não estão no `git-log.md`: a bancada de vídeo, o repositório do próprio site (`ailow-index`), as migrations aplicadas direto em produção e a VPS. Qualquer feito que dependa só deles não pode ser `confirmado` nesta rodada.

Mascaramento: os digests já chegaram mascarados (telefone, e-mail, segredo e id aparecem como marcadores). Não contei termos mascarados porque não executei a máscara; nada literal dos digests entrou nas propostas, e a validação abaixo reprova telefone, sequência longa de dígitos, código de erro da Meta, IPv4 e os nomes de cliente e de pessoa que conheço.

## 2. Resultado

25 propostas, numeração 085 a 109: **17 confirmado, 7 pendente, 1 fora**. Datas: 085 e 086 em 2026-11; de 087 em diante, 2026-12 (ver dúvida D1).

### Tabela de feitos

| Nº | Título (resumo) | Data do fato | Repositório | Stack | Prova | Decisão |
|---|---|---|---|---|---|---|
| 085 | Conferência do extrato C6 ao receber parcela | 26/11 | SGI | React, Supabase, C6 | commits do SGI de 26/11 | publicar (candidata sanitizada) |
| 086 | Central de atendimento com WhatsApp e Instagram | 27/11 | SGI + Chatwoot na VPS | Ant Design, Edge, Chatwoot, Meta | commits `atendimento-v2` S01 a S13 de 27/11 | publicar, `open` (falta o aceite) |
| 087 | Meta App Review | 01/12 | painel Meta | processo | sem commit | `fora` (processo, não entrega) |
| 088 | Primeira coexistência de WhatsApp no Chatwoot | 01/12 | VPS e painel Meta | Chatwoot, Meta | sem commit | pendente (sanitizada) |
| 089 | Estoque assertivo, ledger de porta única | 24/11 | SGI | Postgres, Supabase | commits do estoque assertivo de 24/11 | publicar |
| 090 | Modo tablet nos módulos v2 e Estoque 2.0 | 24 e 25/11 | SGI | Ant Design, React | commits do tablet-v2 e do Estoque 2.0 | publicar |
| 091 | Agente SGI, chat de consulta com número sempre com fonte | 25 e 26/11 | SGI | OpenAI, Edge, Postgres, PWA | commit do módulo e versão da rodada de precisão | publicar (números do eval são do relatório da sessão; ver D3) |
| 092 | Produção Têxtil 2.0 com paridade do PCP | 25 e 26/11 | SGI | Ant Design, React | commits de paridade e correção do Voltar | publicar |
| 093 | Etiqueta de expedição e O.S. com mais informação | 27/11 | SGI | React, NF-e | 3 commits de 27/11 | publicar |
| 094 | Estorno de parcela e auditoria de exclusão no financeiro | 01/12 | SGI | Postgres | migration aplicada em produção, sem commit no log | pendente |
| 095 | Ailow Pulse v1.0.0 em produção | 25 e 26/11 | Pulse | Postgres RLS, MQTT, Swarm, k6 | primeiro commit, PRs S01 a S20, tags v0.1.0 a v1.0.0 | publicar |
| 096 | Read model dos cartões, p95 de 400 a 480 para 155 a 222 ms | 26/11 | Pulse | Postgres, k6 | PRs S12b e S12c com p95 no título | publicar |
| 097 | Rodadas v1.1 a v1.2.2 | 26/11 a 01/12 | Pulse | Postgres, Playwright, nginx | tags v1.1.0 a v1.2.2 | publicar |
| 098 | Cadastro das máquinas e variável Cor com registro de auditoria | 26/11 e 01/12 | Pulse | Postgres | PRs de auditoria | publicar |
| 099 | Ondas de aprimoramento, financeiro visível (v1.9.0) | 24/11 | Cloud | Mantine, Postgres | tag v1.9.0 | publicar |
| 100 | Produtos: modelagem como eixo e custo por variação (v1.10.0) | 01/12 | Cloud | Fastify, Postgres | tag v1.10.0 | publicar |
| 101 | Vendas: fechamento em seções e pós-venda (v1.10.0) | 01/12 | Cloud | Mantine, Fastify | tag v1.10.0 | publicar |
| 102 | Rodada geral de 48 melhorias (v1.13.0) | 02/12 | Cloud | Fastify, OpenAPI, gitleaks | tag v1.13.0 | publicar |
| 103 | Orquestração de subagentes em ondas e worktrees | 24/11 a 02/12 | Cloud | Claude Code | PRs e tags v1.9.0 a v1.13.0 | publicar só no site do Pedro |
| 104 | Harness aberto e onboarding /comecar | 26/11 a 01/12 | `apps` | Claude Code | PR público mergeado, CI | publicar só no site do Pedro |
| 105 | Lighthouse no CI e página Como este site é feito | V16, anterior à janela de commits | site | Astro, Playwright, Trivy | PR do site fora do log | pendente (basta conferir o log do site) |
| 106 | Endurecimento da VPS com firewall | 26/11 | VPS | Hostinger, Docker | sem commit | pendente |
| 107 | Bancada conectada ao Instagram (Metricool e Graph API) | 17 a 24/11 | bancada de vídeo | Metricool, MCP | sem commit | pendente |
| 108 | Clone de voz no ElevenLabs por API | 20 a 24/11 | bancada de vídeo | ElevenLabs | sem commit | pendente |
| 109 | Packs de metodologia (palestra e curso de edição) | 24/11 e 01/12 | harness local | yt-dlp, ffmpeg | sem commit | pendente |

Visibilidade: 085 a 102, 105 a 106, `[ailow, pedro]` com `canonical: ailow`; 103, 104, 107, 108 e 109, `[pedro]` com `canonical: pedro` (competência pessoal, mídia, formação, método). Nenhuma proposta traz `resumo_dono` nem `status_fato` (opcionais; V09 e V10 pedem decisão do Pedro).

### Candidatas 085 a 088 (A1)
- 085 e 086: `confirmado`, porque o `git-log.md` mostra os commits do SGI de 26 e 27/11 que as sustentam. Textos sanitizados: sem nome de cliente nem de perfil, telefone, id de app, canal ou erro da Meta.
- 087: `fora`, sanitizada (id de app e código de erro saíram).
- 088: `pendente`, sanitizada (id de canal, nome de inbox e telefone saíram).

## 3. Descartado, por quê

| Assunto | Motivo |
|---|---|
| Relatório semanal de cobrança, conciliações de extrato por cliente, pendências de pagamento de cliente | financeiro da empresa e cliente nominal |
| Diagnóstico de equipamento pessoal e limpeza de disco | pessoal, sem valor de portfólio |
| Login de funcionário, e-mail de usuário, convite de admin | pessoa nominal e acesso |
| Reels para marca de terceiro | cliente/prospect sem ok |
| SMTP para e-mail da marca | só decisão aberta, nada entregue |
| Mapeamentos somente de leitura do Cursor, conversas sem alteração | sem feito |
| Desligamento dos agendamentos do módulo de teares no SGI (25/11) | migration não commitada; só vale como atualização da #062 (ver §4), não como entrada nova |
| Medidas das máquinas e limiares por categoria do Pulse (02/12) | sem commit no log; aparecem como detalhe de 098 só no que o git sustenta |

## 4. Propostas de atualização de entradas antigas (não editei nenhuma)

- **#076 (coletor MQTT do Pulse):** o coletor foi sucedido pelo Pulse v1.0.0 (nova #095). Sugestão: apontar a #095 no texto e, se a V10 permitir, trocar `status_fato` para refletir que o coletor MQTT foi substituído por conector com spool.
- **#062 (MVP de sensores desligado):** o módulo de teares do SGI teve os 4 agendamentos pausados em 25/11 (sem excluir, reversível); migration criada e ainda sem commit. Dado a confirmar com o Pedro.
- **#078 e #079 (Cloud v1.0.0 e v1.4.0):** seguem corretas; as novas versões entram como #099 a #102.
- **#069 (sete módulos do SGI na v2) e #061 (Financeiro v2):** poderiam citar o Estoque 2.0 e a conferência do extrato (#085, #089, #090); sem mudança obrigatória.
- **#074 (harness v1.0):** a #104 é a continuação pública; avaliar link cruzado.

## 5. Ferramentas novas sugeridas (não usadas no frontmatter)

| id | nome | categoria | onde ajudaria |
|---|---|---|---|
| `viacep` | ViaCEP | integracoes | #102 |
| `lighthouse` | Lighthouse CI | qualidade | #105 |
| `whatsapp-cloud-api` | WhatsApp Cloud API | integracoes | #086, #088 |
| `yt-dlp` | yt-dlp | video | #109 |

## 6. Dúvidas para a EXECUTORA e o Pedro

- **D1 (data):** 088 é de 2026-12, então todas as entradas de 089 em diante precisam de `data >= 2026-12` (regra do feed: nunca decrescente). Vários fatos são de novembro. Adotei o padrão das #083 e #084: `data` pela ordem do feed e o fato real no texto, e deixei de repetir o aviso em cada corpo. Alternativas: renumerar de 087 e 088 para o fim (muda a reserva de D-P04), ou aceitar a nota.
- **D2 (087 `fora`):** mantida no arquivo só para preservar a numeração. Pode virar lacuna e não ser copiada.
- **D3 (números do Agente SGI, #091):** 80,4% para 98,1% e 46% para 100% vêm do relatório da própria sessão, de um eval feito pelo Pedro, e não do git. O commit sustenta o módulo, não a medida. Se preferir, o Pedro confirma ou a frase do eval sai.
- **D4 (#103, pergunta de método):** é o único texto que descreve o método de trabalho com IA em primeira pessoa; o Pedro deve ler antes de publicar.
- **D5 (provas privadas de 094, 105, 106):** viram `confirmado` se o Pedro conferir o `git log` do SGI (commit da migration de 01/12), do site (PR da V16) e o inventário de auditoria da VPS.
- **D6 (#104 URL pública):** supus que o repositório de apps é público, como diz a sessão; confirmar antes de publicar a `prova.publica`.
- **D7 (tags do Cloud como prova pública):** usei o formato `releases/tag/vX` da #078; não verifiquei se cada tag tem página de release.

## 7. Validação

Script `.private/ingestao/scripts/validar-propostas.mjs` (Node puro, sem importar o projeto): confere frontmatter, campos do schema atual (inclui `visibilidade` e `canonical`), `data`, título `tipo(escopo)`, ids de ferramenta e de soft skill nos JSON, numeração e data crescentes a partir da #084, canonical coerente, e os 9 padrões do `bloqueio.ts`, mais telefone, id longo, código de erro da Meta e nomes vetados. Resultado: 25 de 25 aprovadas. Canário: uma cópia com IP, nome vetado e id de ferramenta falso reprovou nos três pontos, e a cópia foi restaurada. A lista local de termos bloqueados não existe nesta máquina, então os nomes de cliente, de funcionário e de prospect da lista local **não** foram conferidos; rode o linter do projeto com a lista antes de copiar para `src/content/prs/`.
