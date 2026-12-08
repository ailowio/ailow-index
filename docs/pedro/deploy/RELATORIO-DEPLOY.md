# Relatório de deploy — v1.18.0 (pedro.ailow.com.br + ailow.com.br)

> Sessão EXECUTORA, 2026-12-08. **O deploy para no Approve** (Environment `producao`, revisor obrigatório). O agente dispara o workflow e para: **quem aprova é o Pedro** (L-0027/L-0036; adendo da SPEC, item 3).

## Estado

| Passo | Estado | Evidência |
|---|---|---|
| PR `feat/pedro-subdomain` | mergeado (squash) às 05:25 BRT de 2026-12-08 | https://github.com/ailowio/ailow-index/pull/49 |
| Checks obrigatórios do PR (verify, e2e, imagem, seguranca-sca, -sast, -segredos) + lighthouse + deploy-test | 8/8 verdes no primeiro push (ver a última linha para o push final) | aba Checks do PR |
| Revisão independente (sessão planejadora) | **não houve**: a planejadora encerrou a espera às 00:29 (memória baixa). Revisão substituta por um subagente novo, só leitura: aprovado com 4 ressalvas não bloqueantes (2 corrigidas antes do merge) | `docs/pedro/review/revisao-independente-executora.md` |
| Tag de rollback | `pre-pedro-deploy-20261208-0451` em `b42e15c` (main antes do merge) | `git show pre-pedro-deploy-20261208-0451` |
| Imagem em produção antes | `ghcr.io/ailowio/ailow-index-web:v1.17.0`, `sha256:37ac7bc487d72a033382df8df4ffb34ffb57541369928e7a362f00d9af9e1f05` (run 45328567167); deploy de 2026-11-24T04:46Z (run 45328665145) | log do workflow `Publicar imagem` |
| Merge (squash) e tag `v1.18.0` | `30fadf0` na `main`; tag `v1.18.0` | `git show v1.18.0` |
| `Publicar imagem` v1.18.0 | sucesso; `ghcr.io/ailowio/ailow-index-web:v1.18.0`, `sha256:5ae8b5935508edc17290249c7e4aaf90790aae9fa1516ec8943cc14146cf9e7f` | run 48019530226 |
| `Deploy` v1.18.0 | **disparado; `validar a tag` ok; `implantar em producao` em `waiting` (aguardando o Approve do Pedro)** | https://github.com/ailowio/ailow-index/actions/runs/48019909584 |
| Checks do PR #49 no último push | 7/8: os 6 obrigatórios + `deploy-test` verdes; `lighthouse` (informativo) reprovou só o `/cv` do subdomínio em desempenho (0,88 < 0,90; oscila: no push anterior passou). A home do subdomínio passou | aba Checks do PR |

## O que sobe

- **ailow.com.br:** versão 1.18.0 no rodapé e no `/versoes`; 16 entradas novas visíveis no Diário de obra (085–106, menos as 2 só do Pedro e as 3 pendentes); ADR 010 na `/como-e-feito`. Nenhuma outra mudança visível (QA, gate 6).
- **pedro.ailow.com.br (novo):** o site de carreira, **não indexável**. O Traefik passa a ter o router `ailow-index-pedro` (Host pedro, TLS pelo mesmo resolvedor ACME, HSTS existente, middleware `X-Robots-Tag`). Nenhum router ou serviço de outro host muda.

## Rollback em 1 comando

```bash
gh workflow run deploy.yml -f tag=v1.17.0
```
Depois, o Approve no Environment `producao` (só o Pedro). O `deploy.sh` do servidor já reverte sozinho se a v1.18.0 não ficar saudável (3 `/health` seguidos); este comando é para regressão percebida depois.

## Roteiro de conferência depois do Approve (cerca de 10 minutos)

Rodar de qualquer terminal com internet:

```bash
# 1. Subdomínio: 200, HSTS e noindex no cabeçalho
curl -sI https://pedro.ailow.com.br/ | grep -iE '^HTTP|strict-transport|x-robots-tag'
# esperado: HTTP/2 200 · strict-transport-security: max-age=31536000 · x-robots-tag: noindex, nofollow

# 2. robots.txt bloqueando tudo
curl -s https://pedro.ailow.com.br/robots.txt
# esperado: User-agent: * / Disallow: /

# 3. Certificado válido (Let's Encrypt, não o padrão do Traefik)
echo | openssl s_client -connect pedro.ailow.com.br:443 -servername pedro.ailow.com.br 2>/dev/null | openssl x509 -noout -issuer -enddate

# 4. Todas as rotas e os PDFs
for r in / cases/ cases/pulse-iot-industrial/ para/fde/ para/iiot/ para/produto/ para/automacao/ cv/ stack/ stack/todas/ trajetoria/ diario/ midia/ en/ en/cv/ cv/pedro-fernandes-cv-pt.pdf cv/pedro-fernandes-cv-en.pdf; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://pedro.ailow.com.br/$r")" "$r"
done
# esperado: 200 em todas

# 5. O apex continua igual
curl -s -o /dev/null -w '%{http_code}\n' https://ailow.com.br/health
curl -s https://ailow.com.br/ | grep -c 'pedro.ailow.com.br'
# esperado: 200 · 0 (nenhum link para o subdomínio)
```

6. **Linha de base:** repetir a medição de `docs/pedro/deploy/baseline.md` (`bash .private/deploy/baseline.sh pos-deploy`, na máquina do Pedro). Qualquer host que mudar de status, exceto o `pedro.ailow.com.br` (que deve passar a 200 com Let's Encrypt), é regressão: **rollback imediato** pelo comando acima.

**Se o certificado do subdomínio não sair** (o `openssl` do passo 3 mostrar `TRAEFIK DEFAULT CERT` depois de alguns minutos): é o caso da L-0033. A correção é forçar o serviço a reaplicar as labels (`docker service update --force ailow-index_site`) no servidor. Isso é mudança manual de produção: **só o Pedro**, com registro (AUD-24). Não reverte o apex.
