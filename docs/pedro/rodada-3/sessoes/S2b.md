# S2b · Conteúdo técnico (rodada 3), 2026-12-10

Branch `feat/pedro-r3-s2b`, base `5d4b9de`. Tier A. Regras: ADR 002, 006, 010; L-0002, L-0005, L-0006.

## Fontes lidas (só leitura)

- `ailow-cloud` (público): `git show origin/main:` de `package.json` (api, web, shared), README, CHANGELOG (1.11.0 a 1.14.0), `docs/adr` (001 a 023), ADR 023, spec de 09/12 do leitor de QR, `manifest.webmanifest`, `sw.js`, `deploy.yml`, `ci.yml`; `gh run list` do workflow Deploy.
- `ailow-pulse` (privado, checkout local): `package.json` dos 4 apps, README, ADR 001 e 004, CHANGELOG até a v1.2.2, `docs/desempenho/capacidade.md`, manifesto do PWA, plano de execução, `legado/`.
- SGI (`ailowio/sgi-copel`, via `gh api`): `package.json`, README, CHANGELOG (topo), pastas `supabase/functions` e `supabase/migrations`, workflow `qualidade.yml`, `e2e/tablet`, 25 commits recentes.
- Sites: `ailowio/outline` (público) e `ailowio/jac-planos-saude` (privado): `package.json`, README, `vercel.json`, docs, histórico de commits.
- Harness (`D:/apps/harness`) e bancada (`D:/videos/_harness`): só a lista de práticas e o TOOLS.md.
- Feed (`src/content/prs`, #25 a #107) e os 2 cases de 09/12 como referência de tom.

## O que não consegui confirmar

- **Conclusão do deploy de 09/12 do Cloud:** o workflow Deploy foi disparado em 09/12 às 22h13 UTC e estava `waiting` (aprovação) quando li. A implantação definitiva é o relato do Pedro; a spec de 09/12 do repositório confirma só que ela estava prevista para esse dia. O feed #108 diz isso com todas as letras.
- `git log` do `ailow-cloud` entre 02/12 e 09/12 não tem commits; em 09/12 há só a v1.14.0 (leitor de QR no iPhone). Nada de 08/12.
- Onde Outline e JAC estão publicados (nenhum URL no repositório), tráfego ou resultado.
- Data do site da JAC: as datas dos commits (10/03/2026) divergem do último push do GitHub (03/10/2026, possível troca dia/mês); por isso o feed usa só "2026" no texto e a JAC **não** entrou na trajetória.
- Se o corte do coletor Python do Pulse (S21 do plano) aconteceu; o texto diz só que o coletor antigo está em `legado/`.
- Estado do SGI depois de 27/11/2026 (último commit do GitHub); o case diz isso.
- Não li a bancada de vídeo a fundo: a entrada #98 (Metricool) está `pendente`, então ela não entra na stack.

## Itens de stack e prova (20 itens, 6 grupos; Front-end 5, os demais 3)

| Grupo | Item | Evidência (prova) |
|---|---|---|
| Back-end | TypeScript, Node.js e Fastify (Zod, OpenAPI 3.1) | cloud-api-fastify-rls-ci-seguranca (#75, repo público) |
| Back-end | Postgres com RLS | pulse-v1-0-0 (#94) |
| Back-end | Supabase e Edge Functions (Deno) | sgi-repositorio-v2-630 (#112, nova) |
| Front-end | React e TypeScript com Vite | cloud-front-react-mantine-pwa (#115, nova) |
| Front-end | Ant Design e Mantine | sgi-modulos-v2-antd (#69) |
| Front-end | Tailwind, Radix e shadcn/ui | sgi-repositorio-v2-630 (#112) |
| Front-end | Next.js, Astro e sites entregues (JAC, Outline) | site-jac-planos-saude (#111, nova); Astro e Lighthouse: #88 citado no texto |
| Front-end | PWA, service worker e leitor de QR | cloud-leitor-qr-iphone-zxing (#109, nova) |
| IoT | MQTT (Mosquitto e mqtt.js) | pulse-v1-0-0 (#94) |
| IoT | ESP32 e FreeRTOS | pulse-subcontagem-firmware-v1-9 (#80) |
| IoT | Python | pulse-coletor-mqtt-postgres (#76) |
| IA | n8n | agente-producao-telegram (#33) |
| IA | APIs de LLM, RAG e consulta tipada | agente-sgi-consulta-com-fonte (#91) |
| IA | Claude Code, Cursor e harness | agentes-orquestracao-subagentes (#105) |
| Infra | Docker, Swarm, Traefik e Linux (VPS) | cloud-v1-0-0-producao (#78) |
| Infra | GitHub Actions e CI de segurança | cloud-api-fastify-rls-ci-seguranca (#75) |
| Infra | Playwright, Vitest e k6 | cloud-testes-k6-e2e-slo (#77) |
| Gestão | BPMN, SIPOC e mapeamento | gestao-processos-sebraetec (#107) |
| Gestão | Viabilidade, custos e preços | gestao-aquisicao-concorrente (#107) |
| Gestão | Layout, elétrica e NR-10/NR-12 | gestao-layout-deslocamento (#107) |

## Entradas novas do feed (todas `confirmado`; S5 reorganiza)

| # | Assunto | Visibilidade | Prova |
|---|---|---|---|
| 108 | Cloud implantado de forma definitiva na loja piloto (09/12), relato do Pedro | ailow, pedro | privada: relato + spec + deploy visto `waiting` |
| 109 | Leitor de QR no iPhone com ZXing (v1.14.0) | ailow, pedro | pública: ADR 023 |
| 110 | Site da banda Outline | pedro | pública: repositório |
| 111 | Site da JAC Planos de Saúde (Next.js) | pedro | privada |
| 112 | SGI: inventário da versão 2.630.1 (99 Edge Functions, mais de 600 migrações, 12 módulos v2) | pedro | privada |
| 113 | Pulse: stack e arquitetura (4 serviços, 4 pacotes, 13 ADRs) | ailow, pedro | privada |
| 114 | Interface do Pulse pública desde 08/12 | ailow, pedro | pública: PR #51 do site |
| 115 | Front do Cloud e do Pulse (React 19, Mantine 9, Vite 8, PWA) | ailow, pedro | pública: package.json na v1.14.0 |

Nenhuma ficou `pendente`. A #108 é `confirmado` pelo relato do Pedro (como a homologação bancária), com a ressalva escrita na própria entrada. Como a validação do feed exige datas não decrescentes por número, todas levam `data: "2026-12"` (mês do registro), com a data real no texto.

## Evidências novas (`evidence.json`)

cloud-implantacao-loja-piloto (#108), cloud-leitor-qr-iphone-zxing (#109), cloud-front-react-mantine-pwa (#115), site-banda-outline (#110), site-jac-planos-saude (#111), sgi-repositorio-v2-630 (#112), pulse-stack-arquitetura-adrs (#113), pulse-interface-publica (#114), sgi-producao-textil-paridade-pcp (#92), sgi-etiqueta-expedicao (#93).

## Trajetória

Marcos novos (PT e EN, mesma prova): 2025-12-23 Outline (#110), 2026-12-08 interface do Pulse pública (#114) e **2026-12-09 Cloud implantado de forma definitiva na loja piloto (Marcant), no celular do dono e do operador (#108)**. Sem nome de pessoa.

## Cases

SGI, Cloud e Pulse reescritos/atualizados (PT e EN, "Atualizado em 10/12/2026", `periodo` até dez/2026). O SGI ganhou estoque, modo tablet, PCP, agente, atendimento, etiqueta e o inventário; o Cloud, a implantação, o ADR 021 (só o CEP sai), o service worker de casca e o leitor de QR no iPhone; o Pulse, o conector TypeScript, a interface pública, v1.2.2 e a capacidade com k6.

## Q14 (`para/*`)

`fde`, `produto` e `iiot` (PT e EN): uma frase em cada `por_que_eu` com a implantação de 09/12, a interface pública do Pulse e o conector em TypeScript (coletor Python como legado). `automacao` não mudou.

## Decisões

1. **Cap de 20 itens da stack mantido.** O esquema (`min 10, max 20`) e o teste `conteudo.test.ts` ("de 10 a 20 itens") limitam a stack; com 6 grupos de no mínimo 3 e front-end 5, cabem 20 itens se cada item agrupar tecnologias afins. Não alterei o teste. Se o Pedro quiser um item por tecnologia, é decisão do orquestrador: subir o `.max(20)` e o teste.
2. **Cases seguem no template fixo.** O teste "os outros 3 cases seguem no template fixo" trava `formato` indefinido; converter para `narrativo` exigiria alterá-lo. A profundidade veio dentro das 8 seções.
3. **Data de atualização:** o esquema do case não tem campo; usei a linha "Atualizado em 10/12/2026" no corpo e o `periodo`.
4. **Esquema:** `AREAS` ganhou `"Sites"` (só o enum, usado apenas na validação), para as evidências dos sites.
5. **Bancada de vídeo, Remotion, ffmpeg:** fora da stack (sem prova confirmada no feed; #98 está pendente e o teto é 20).
6. **Escopo do PDF do CV:** os PDFs de `public-pedro/cv/` guardam o hash das fontes; mudar a stack os desatualiza. Não regenerei (a S2a reestrutura o CV).

## Testes antigos alterados

- `test/v09-diario.test.ts`: `toHaveLength(100)` para `108` e comentário; `test/fixtures/v09-feed-main.json`: +108 a 115 e descrição. Motivo: o próprio fixture manda quem acrescentar entrada atualizá-lo no mesmo PR (precedente: #107). Nenhuma expectativa foi enfraquecida; `v11-correcoes-feed.test.ts` passa sem mudança.
- Nenhum outro. Teste novo: `test/pedro/rodada3-stack.test.ts` (front-end ≥ 5, grupos ≥ 3, paridade PT/EN, provas resolvem, cases datados, marco de 09/12, Tiozão fora, com canários).

## Estado do `verify`

Lint, `astro check` e a suíte (exceto 7 testes) verdes. **Falham só os 7 de `test/pedro/cv-pdf.test.ts`** (hash das fontes do CV mudou, PDFs desatualizados). Resolver regenerando com `npm run cv:pdf` depois que a S2a integrar. Build: ver relatório.

## Pendências

- Regenerar os PDFs do CV (acima).
- S5: reorganizar #108 a #115; a #108 merece conferência do Pedro quando a conclusão do deploy for vista.
- Aceite do leitor de QR no iPhone real e conclusão do deploy de 09/12: não verificados.
- Se quiser a JAC na trajetória, falta uma data confiável.
