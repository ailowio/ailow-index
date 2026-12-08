# ADR 010: Subdomínio pedro.ailow.com.br como segundo build na mesma imagem

- **Status:** Aceito (2026-12-08)
- **Data:** 2026-12-07/08 (SPEC `docs/pedro/SPEC.md`, sessão noturna em duas sessões: planejadora e executora)
- **Decisores:** o Pedro pediu explicitamente o subdomínio e delegou a decisão de arquitetura ao orquestrador (adendo da SPEC, 2026-12-07). A proposta e as alternativas são da sessão planejadora (`docs/pedro/DECISOES.md`, D-P01); o aceite e este registro são da sessão executora. A indexação pública (`PEDRO_PUBLIC_LAUNCH`) fica com o Pedro.
- **Tier do app:** A (sem mudança: os dois sites são estáticos, sem formulário nem dado de terceiro)
- **Regras do harness relacionadas:** ARQ (decisão estrutural ⇒ ADR), OPS-04/05, AUD-24/27, SEC-01/12, TEST-01, CI-01
- **Relacionado:** ADR 001 (site estático em Astro), ADR 002 (portfólio como changelog), ADR 004 (pipeline de deploy), ADR 005 (zero terceiros antes do toque), ADR 006 (fonte única de fatos)

## Contexto

O ailow.com.br passa a falar só como empresa (B2B), e o site de carreira do Pedro vai para `pedro.ailow.com.br`
(SPEC §1). O DNS do subdomínio já aponta para o host. O deploy só pode usar o pipeline existente (ADR 004): o
`deploy.yml` manda `deploy vX.Y.Z` por uma chave SSH de comando forçado, e o servidor roda o `ops/deploy/deploy.sh`
**da própria tag**, que aplica `ops/stack/index.yaml` (com as labels do Traefik) por `docker stack deploy`. Mudar o
script de entrada da chave, criar outra chave ou outro Environment é mudança manual de infraestrutura, proibida
pela SPEC (regra 3). O ailow.com.br não pode mudar de forma visível, exceto pelas entradas novas do diário.

## Decisão

1. **Segundo build Astro no mesmo repositório:** `astro.pedro.config.mjs` (`srcDir: ./src-pedro`,
   `outDir: ./dist-pedro`, `publicDir: ./public-pedro`, cache próprio, `site: https://pedro.ailow.com.br`). O build
   pedro importa componentes, tokens e dados de `src/` (fonte única, ADR 006); conteúdo próprio em `content/pedro/`.
2. **Mesma imagem, roteamento por hostname:** a imagem leva `dist/` em `/usr/share/nginx/html` (inalterado) e
   `dist-pedro/` em `/usr/share/nginx/pedro`. O nginx ganha um segundo `server` (`server_name pedro.ailow.com.br`);
   o atual vira `default_server` explícito (o `/health` por `127.0.0.1` continua caindo nele).
3. **Traefik só por acréscimo no `ops/stack/index.yaml`:** router `ailow-index-pedro` (Host pedro, TLS, mesmo
   resolvedor ACME, HSTS existente) e middleware `ailow-index-pedro-noindex` (`X-Robots-Tag: noindex, nofollow`),
   apontando para o mesmo serviço. Nenhum router ou middleware existente muda; nenhum outro host é tocado.
4. **Não indexável até o Pedro decidir (D-P02):** meta `noindex, nofollow` em todo HTML, `X-Robots-Tag` no nginx e
   no Traefik, `robots.txt` com `Disallow: /`, sem sitemap, sem link do ailow.com.br para o subdomínio,
   `PEDRO_PUBLIC_LAUNCH = false` versionado. Ligar a indexação = PR do Pedro.
5. **Feed com duas visões (D-P03):** `visibilidade` (`ailow`, `pedro`, default os dois) e `canonical` no schema do
   ADR 002; o ailow.com.br filtra por `ailow`, o `/diario` do subdomínio por `pedro`.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| Stack/serviço separado (`ailow-pedro`) com imagem própria | Exige nova entrada no script de comando forçado, chave e Environment: mudança manual de infraestrutura. |
| Mesmo build com páginas em `/p/…` e `addPrefix` no Traefik | As páginas pessoais ficariam também em `ailow.com.br/p/…`: conteúdo duplicado e separação quebrada. |
| Repositório separado | Pipeline, chave, ruleset, CI e imagem novos: o mesmo bloqueio de infraestrutura, com mais manutenção. |

## Consequências

- Um deploy atualiza os dois sites; um erro de nginx derruba os dois hosts. Mitigação: smoke da imagem com os dois
  `Host`, `default_server` explícito, reversão automática do `deploy.sh` (3 `/health` seguidos) e rollback pela tag
  anterior.
- O build e o `verify` ficam mais longos (dois builds), e a imagem um pouco maior.
- A verificação de fora do `deploy.yml` continua só no apex: um certificado ACME atrasado no subdomínio não reverte um
  deploy bom do ailow.com.br. A conferência do subdomínio é manual, pelo roteiro do relatório de deploy.
- **Rever se** o site pessoal ganhar formulário, API ou dado de terceiro: aí vira app próprio, com ADR novo.
