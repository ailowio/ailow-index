# S2a · CV (rodada 3), 2026-12-10

Branch `feat/pedro-r3-s2a`, base `8dbb44a`, com `feat/pedro-rodada-3` integrada em `8822fc4` (S3), `1d03da2` (D-R3-07/08) e `543bd66` (S7, `b1388a3`). Fechada pela S2a-bis: commits `58405d2` (CV) e `fedef63` (decisões e relato). Tier A. Itens: Q09, Q10, Q11, Q12, Q14, Q20 (Q13: nada a mudar). Regras: ADR 006, 008 (V13), 010; L-0002, L-0005, L-0006, L-0012, L-0015, L-0017. Decisões: D-R3-S2a-01 a 05 em `docs/pedro/DECISOES.md`.

## Fontes usadas (só leitura)

- Fala do Pedro de 10/12 (transcrição local do áudio, 02:09 a 07:17): CV em PDF reestruturado, CV online com tudo o que foi dito, "a Ailow nasceu para sanar uma necessidade da Copel", foto nova do acervo, cursos e capacitações, problemas que chamem atenção.
- Cases: `gestao-aquisicao-relayout` e `agentes-ia-operacao` (narrativos de 09/12) e os técnicos atualizados pela S2b (`sgi-…`, `ailow-cloud-saas`, `pulse-iot-industrial`); `content/pedro/evidence.json` (78 evidências); `trajetoria.pt.md`; feed `src/content/prs/` (só `confirmado`): #1–#9, #12–#14, #16, #26, #33, #49, #52, #54, #67, #74, #82, #85, #89–#91, #97, #105, #107, #108, #112, #113.
- Formação e certificados: `docs/pedro/rodada-2/fontes-linkedin.md`, `certificados.json`, feed #5 (MBA concluído em abr/2025).
- Capacitações: `D:/apps/harness/SOURCE.md` (FullCycle 4.0, Geração Tech/IEL-CE) e `D:/apps/harness/metodologias/INDEX.md` + `SOURCE.md` de cada pack (IA Generativa 4.0, Promovaweb, EDIT IA PRO, talk do Boris Cherny). Só nome, instituição e situação; nada de material de curso.
- Foto: acervo `D:/videos/_projetos/marca-pedro/acervo/` e `_catalogo/catalogo_mestre.csv` (só leitura).

## Experiências: antes → depois

| Antes (rodada 2) | Depois |
|---|---|
| 2 cargos (Fundador 6 itens; Copel 5), sem contexto | 3 cargos com contexto: Fundador, Ailow (5); Automação e IA aplicada, Copel e Ailow (3); Sócio-gestor, Copel (3). Total 11 |
| "tirar do papel um SaaS com um cliente que não é técnico" | Contexto do fundador: a Ailow nasceu de uma necessidade da Copel (compra de concorrente, planta única, n8n desde fev/2025, fundação em 29/10/2025; Copel = cliente zero do SGI e do Pulse; Cloud = primeiro produto para fora). O item do Cloud abre com a loja e o dono que pede por áudio, e fecha com a implantação de 09/12 |
| SGI: "emitir NF-e e cobrar dentro do sistema" | SGI a partir do relatório de processos de 14/11/2025; resultado com 2.630.1, 99 Edge Functions, 600+ migrações, 12 módulos v2 |
| Extrato C6 e estoque em itens separados | Um item "dinheiro e estoque que não podiam errar" (recarga de celular e boleto entrariam como recebido; 10 funções conferidas) |
| Pulse p95 e Pulse recriado em itens separados | Um item: MVP desmontado → produto multiempresa, p95 400–480 → 155–222 ms, v1.0.0 em 15 h, 27 máquinas, interface pública |
| Firmware v1.9 | Mesmo item, com a hipótese descartada e a origem da v1.0 (eletrônica do zero) |
| Agentes no Telegram + harness | Novo cargo de automação: Agente SGI (98,1%, era 80,4%; 46% → 100% fora do roteiro); primeiro PCP no n8n (Conta Azul por OAuth 2.0, Asana a cada 5 min; o nome Ailow vem daí); agentes da rotina e a LINA que não pegou |
| Gestão: compra + layout num item; quadro NR noutro | Três itens de gestão: compra com VPL > 0; layout/mudança/elétrica (110,41 m → 34,18 m; 82,64 m → 42,64 m; 2,46 Ω); processos (SIPOC, POPs) → SGI e quadro NR antes do sensor |

Cada item traz o case e de 1 a 4 evidências (link "Diário #NNN"); todas resolvem (teste).

## Página (Q10) e PDF (Q09)

- Ordem: cabeçalho (foto, nome, headline, PDF, LinkedIn, e-mail) → Resumo (lide + o que procuro) com 6 números em cartões (cada um com a prova) → Experiência → Competências (5 grupos, 40 itens, com o front-end da S2b) → Formação, capacitações e idiomas (formação, cursos, certificados, mídia, idiomas) → contato do rodapé do site.
- Visual: tokens do site, títulos com sublinhado amarelo, foto com sombra de quina reta, cargo com período em selo mono, passos com coluna de rótulos no desktop, cartões de 2 colunas a partir de 48 rem, chips. Mobile primeiro.
- PDF: coluna única, foto pequena no cabeçalho (JPEG), 9,5 pt; base PT/EN com 3 páginas, variantes com 2.

## Capacitações incluídas

| Item | Fonte | Situação escrita |
|---|---|---|
| Administração, UFC, 2021 | trajetória, feed | concluído |
| MBA em Gestão Empresarial, FGV, fev/2024–abr/2025 | feed #5, LinkedIn | concluído |
| FullCycle 4.0 (Projeto Final = Cloud, 16/11/2026) | feed #82, harness `SOURCE.md` | concluído (certificado nov/2026) |
| 10 certificados do LinkedIn | `fontes-linkedin.md` | 6 com frase de uso/tema e prova no diário |
| IA Generativa 4.0, Geração Tech (IEL-CE) | harness `metodologias/INDEX.md`; uso no feed #91 | matriculado |
| Fundamentos de n8n; Fundamentos de Engenharia de Prompts (NoCode StartUp) | feed #2 e #4 | concluídos |
| Formações da Promovaweb (Automação com n8n, Agentes de IA com n8n, DevOps) | harness `metodologias/promovaweb/SOURCE.md` | acesso de aluno, em estudo |
| EDIT IA PRO (edição de vídeo com IA), Hubla | harness `metodologias/edit-ia-pro/SOURCE.md` | acesso de aluno, 16 aulas em 6 módulos |
| Fora: talk do Boris Cherny | YouTube público | não é curso |

Total na página: 3 de formação + 5 cursos + 10 certificados = 18, igual em PT e EN (teste e E2E).

## Foto (Q12)

Quadro do Experiências Inspiradoras (UFC), acervo `V003`, t = 1737,5 s; recorte 560 x 560 em (465, 8); `pedro-cv-480.webp` (22 KB) e `pedro-cv-240.jpg` (12 KB, papel). Alt: "Pedro Fernandes, sentado num banco ao ar livre, de camisa escura, olhando para a câmera". Candidatos descartados: capa da A03 (selfie, boca aberta), quadros da série de entrevistas (clone de IA, com marca de terceiro ao fundo), V409 (selfie contra a luz). **Recomendo usar a mesma foto na home** (o pôster/avatar ainda é o quadro da TV Verdes Mares, de luz fria e sem expressão); não troquei (escopo da S3).

## Q14

Conferido contra a S2b: stack (front-end React/Vite, Ant Design e Mantine, Tailwind/Radix/shadcn, Next.js e Astro, PWA) refletida nas competências; números do SGI (2.630.1, 99, 600+, 12), Pulse (v1.2.2, interface pública em 08/12, 27 máquinas) e marco de 09/12 (implantação na loja) iguais aos cases e às evidências. Variantes: textos da rodada 2 continuam verdadeiros; só a ordem de seções mudou.

## Canários (L-0006)

Em `test/pedro/rodada3-cv.test.ts`: item sem prova / id inexistente / prova `spec:` que não vira link reprovam; o texto antigo do CV é pego pela regra da frase; curso sem situação, com chave a mais ou com fonte fora do formato reprova; número de destaque que não está na métrica é apontado; arquivo que não é WebP reprova. No E2E, a regra da frase pega o texto antigo.

## Testes antigos alterados

`test/pedro/rodada2-paginas-a.test.ts` (foto e ordem/título dos H2), `e2e/pedro/pedro.e2e.ts` (ordem/título dos H2), `e2e/pedro/rodada2-paginas-a.e2e.ts` (foto no papel). Motivo e regra nova: D-R3-S2a-05.

## Números

- Vitest antes (base 8dbb44a, antes do merge da S3): 1211 testes, 7 falhando (todos de `cv-pdf.test.ts`, PDFs desatualizados pela S2b).
- Fechamento (S2a-bis, sobre `1d03da2`, antes do merge da S7): `npm run verify` verde (lint 0 erro, `astro check`, Vitest **70 arquivos, 1252 testes**, build, peso); `cv-pdf.test.ts` verde sem regerar (PDFs já batiam com as fontes). E2E pedro (portas 4359/4360): **708 passaram, 2 pulados** (screenshots da S3, só com `S3_SCREENSHOTS=1`), 0 falha.
- Depois do merge de `b1388a3` (S7, em `543bd66`; conflito só em `DECISOES.md`, as duas seções mantidas): as fontes do CV não mudaram e o `cv-pdf.test.ts` passou sem regerar. `npm run verify` verde, Vitest **71 arquivos, 1281 testes**; E2E pedro **739 passaram, 7 pulados** (screenshots da S3 e da S7 sob variável, e os testes de celular da S7 no projeto 1440), 0 falha. Portas 4359/4360 livres no fim.
- Layout (L-0015): `/cv/`, `/en/cv/`, `/cv/fde/`, `/en/cv/iiot/` a 360 e 1440 px, temas escuro e claro: `scrollWidth = clientWidth` em todas e 0 elemento do `article.cv` passando da largura. Screenshots olhados (topo, números, 1º item, cursos).

## Pendências

- O case do Cloud (fora do escopo) diz "Tirar um produto do papel" no capítulo Problema; o dist não tem mais a frase do CV, mas a S9 pode querer reescrever.
- Nas páginas EN, as provas "Journal #NNN" apontam para `/diario#pr-NNN` (PT), como em todo o site (observado pela S3; fica para a S5/S9).
- `test/pedro/preencher.test.ts` estourou 5 s uma vez com a máquina carregada (12 s) e passou sozinho; não tem relação com o CV.
- Autorização de uso de imagem da UFC: o catálogo da bancada pede checar antes de postar; registrar com o Pedro.
- Foto da home: recomendo a mesma do CV (ver Q12); decisão do Pedro ou de uma sessão da casca.
- O `uso` do curso de n8n cita o servidor de 17/02/2025 e o PCP, mas a `prova` é o feed #2 (o curso); os outros fatos estão no feed #1 e no case de agentes. Aceitável; uma S9 pode trocar por link ao case.
- PR, push e deploy ficam com o orquestrador e o Pedro.
