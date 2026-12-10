---
titulo: "SGI: ERP próprio da fábrica, da NF-e à conciliação bancária e ao agente de consulta"
cliente: "Copel (indústria gráfica e têxtil)"
periodo: "dez/2025 a dez/2026"
status: "producao"
stack: ["React", "TypeScript", "Vite", "Ant Design", "Tailwind", "Radix", "TanStack Query", "Supabase", "Postgres", "Deno", "Edge Functions", "NF-e", "Brasil NFe", "Asaas", "Chatwoot", "OpenAI", "Playwright", "Vitest", "GitHub Actions"]
evidencias: ["sgi-v1-0-0", "sgi-modulos-v2-antd", "sgi-financeiro-v2", "sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-conta-azul-oauth-outbox", "sgi-conciliacao-c6", "sgi-integracao-bancaria-homologada", "sgi-estoque-ledger", "sgi-ci-qualidade", "sgi-modo-tablet", "sgi-central-atendimento", "sgi-producao-textil-paridade-pcp", "sgi-etiqueta-expedicao", "agente-sgi-consulta-com-fonte", "sgi-repositorio-v2-630"]
familias: ["A", "C", "D"]
resumo: "ERP próprio de uma fábrica: v1.0.0 três semanas após o primeiro commit, NF-e própria, conciliação do extrato C6, estoque com ledger, modo tablet e agente de consulta; versão 2.630.1 conferida em 27/11/2026."
---

**Atualizado em 10/12/2026.** **Em uma linha:** construí e mantenho o SGI, o ERP da Copel: primeira versão marcada em 31/12/2025, três semanas depois do primeiro commit; NF-e emitida dentro do sistema; 99 Edge Functions em Deno, mais de 600 migrações e 12 módulos v2 no inventário da versão 2.630.1, de 27/11/2026.

## Contexto

O SGI é o sistema de gestão da Copel (indústria gráfica e têxtil), o cliente zero da Ailow. O primeiro commit é de 11/12/2025, a partir de um template do Lovable com a navegação e um painel; a v1.0.0 foi marcada em 31/12/2025, e a primeira ideia do sistema veio do relatório de processos de 14/11/2025 (veja o [case de gestão](/cases/gestao-aquisicao-relayout)). A partir de julho de 2026 o sistema foi migrado módulo a módulo para a v2, em Ant Design: dez módulos em outubro (sete deles entre 9 e 20/10/2026) e 12 no inventário do README de 27/11/2026, mais o Agente SGI. Sou o dono do produto; parte do código é feita por subagentes de IA, uma tarefa por vez, e eu reviso cada uma antes da seguinte.

O último estado que conferi no repositório é o de 27/11/2026; o que aconteceu depois disso não está neste case.

## Problema

Cinco pontos concretos, todos vindos da operação:

- Emitir NF-e e cobrar dentro do próprio sistema, e não em ferramentas separadas.
- Marcar um recebimento e conferir, na hora, se o crédito existe de fato no extrato do banco.
- Estoque desalinhado antes de um inventário físico: três estoques em paralelo, saídas manuais competindo com a baixa automática e sem transformação de matéria-prima em semiacabado.
- Quem planeja a produção continuava no módulo antigo, e a expedição e o atendimento pediam telas de tablet e de celular.
- Atendimento em duas telas: o WhatsApp e o módulo comercial.

## Restrições

- Sistema em produção, usado pela operação: uma migration errada falharia em produção (isso quase aconteceu, abaixo).
- Repositório privado; a prova pública é o relato e o histórico no diário, não código aberto.
- Dado financeiro real: o desenho evita um robô em segundo plano mexendo em dinheiro.
- API do banco: o formato real da resposta só se conhece lendo o extrato de produção, em modo só leitura.
- Dois sistemas de design convivem durante a migração: a v1 de um módulo não pode mudar quando ele ganha a v2.

## Decisões e trade-offs

- **NF-e dentro do SGI, pela API do Brasil NFe**, com Edge Functions em Deno sobre Supabase. Troca de uma dependência de ferramenta externa por código meu para manter: hoje são 22 funções com o prefixo da NF-e.
- **Conciliação no momento do recebimento, sem robô em segundo plano.** Ao marcar uma parcela como recebida pela conta C6, o sistema busca o extrato do dia e procura um crédito de mesmo valor e data, com tolerância de um dia. O nome de quem pagou fica de fora da conta, porque muitas vezes quem paga é um terceiro. Com mais de uma candidata, a pessoa escolhe; se o banco não responde, a baixa segue como antes. O custo: a conferência só acontece quando alguém registra o recebimento.
- **Ledger de porta única no estoque (24/11/2026).** O diagnóstico mostrou que o ledger técnico estava íntegro e que o problema era de modelo operacional. A migration que fecha o lançamento direto na tabela só foi aplicada depois de eu conferir as 10 funções do banco que gravam no estoque. Custo declarado: quem usar o lançamento manual antigo recebe erro de permissão até o front novo ser publicado.
- **Modo tablet só onde liga (24 e 25/11/2026).** Quatro módulos v2 ganharam as diretrizes de mobile (a tela não rola inteira, o Voltar nunca sai do app, botões de pelo menos 48 px), e o desktop e a v1 ficaram sem nenhuma alteração.
- **Paridade antes de trocar o módulo antigo.** Para a Produção Têxtil 2.0 listei tudo o que o módulo antigo fazia, levei o que faltava (busca, painel do pedido e demandas de estoque) e escrevi um guia de uso tarefa por tarefa, porque quem planeja a produção não leria documentação técnica.
- **Agente de consulta só de leitura (25 e 26/11/2026).** O Agente SGI responde com dados vivos do Postgres por ferramentas de consulta tipadas, sem SQL escrito pelo modelo, e um verificador barra número que não está nas fontes. Medi com 107 perguntas conferidas por SQL: de 80,4% para 98,1% de acerto.
- **Atendimento 2.0 com o Chatwoot como motor de canal.** O operador responde de dentro do SGI, com WhatsApp e Instagram pela API oficial da Meta; o painel do Chatwoot fica só como motor.
- **Cortar uma integração que não se pagava.** O Conta Azul foi integrado com OAuth 2.0 (03/07/2026) e fila outbox (setembro de 2026) e cortado na release 2.425.2, de 20/10/2026.
- **Cobrança pelo Asaas e emissão fiscal pelo Base ERP** (commits de 27/07/2026).

## Arquitetura

Front em React 18 com Vite 5 e TypeScript: Ant Design 6 com ProComponents nos módulos v2 e Tailwind com componentes Radix (estilo shadcn/ui) nos demais, TanStack Query nos dados, React Hook Form com Zod nos formulários. Postgres no Supabase com as regras de estoque no banco (funções que gravam no ledger), e Edge Functions em Deno para tudo que fala com o mundo: Brasil NFe, Asaas, a API do banco, o Chatwoot e o agente. A conciliação é uma consulta pontual disparada pela tela de recebimento, e o leitor do extrato é coberto por teste com fixture anonimizada.

O CI (GitHub Actions) roda lint sem nenhum aviso, checagem de tipos, testes com Vitest e uma checagem de tipos própria das Edge Functions; uma trava impede aumento dos erros de lint e de tipos (30/09/2026). Os testes de navegador do modo tablet usam Playwright.

## O que quebrou e como corrigi

- **O extrato do banco não tinha o formato que eu supunha.** Antes de ligar a tela, li o extrato real de produção, só leitura: o valor vem sem sinal e a direção está em um campo à parte. Com o leitor como eu o tinha desenhado, recarga de celular e boleto pago entrariam como dinheiro recebido. Corrigi o leitor com base nesse extrato, anonimizado, e fixei o caso em teste.
- **Uma corrida de estado na tela de conciliação**, vinda do plano original, foi pega na revisão de cada tarefa do subagente, antes da seguinte.
- **Uma migration que teria falhado em produção.** Ao aplicar o modo tablet em quatro módulos, uma migration que recria a lista de módulos permitidos não incluía um módulo que já tinha permissão. Peguei antes de aplicar; e, por misturar sessões de duas ferramentas no mesmo diretório, gravei um backup do working tree numa ref local antes do commit.
- **Gate de segurança do Atendimento 2.0:** a última sessão achou e corrigiu um bloqueador, URLs de anexo sem checagem de esquema.
- **Etiqueta de expedição (27/11/2026):** para caber nos 10 por 15 cm com nome longo, 5 itens e observação, o QR code diminuiu de 28 para 18 mm. O deploy da função da NF-e travou porque o Docker não respondia; a mudança na NF-e só vale depois desse deploy, e uma falha ao criar uma venda de saco continuou sem correção, porque sem a mensagem de erro não achei a causa.
- **A integração do Conta Azul** foi construída e depois cortada (acima): o registro cobre o código, não um resultado medido.

## Resultado

- v1.0.0 em 31/12/2025, três semanas depois do primeiro commit.
- NF-e própria: mais de 20 Edge Functions de integração, em agosto de 2026; a emissão está em uso.
- Dez módulos na v2 em outubro; 12 no inventário de 27/11/2026, na versão 2.630.1.
- Estoque: 10 funções do banco conferidas antes de fechar o lançamento direto (24/11/2026).
- Modo tablet em 4 módulos, com 140 testes unitários passando na entrega e nenhuma tela aberta ainda num tablet de verdade.
- Agente SGI em produção, com acerto de 80,4% para 98,1% em 107 perguntas.
- Integração direta com o banco: homologação concluída em 19/11/2026, segundo o meu relato; a conciliação automática ainda está em validação.
- Atendimento 2.0 (WhatsApp e Instagram) construído em 27/11/2026 e em validação: falta o período em paralelo ao WhatsApp atual.
- Financeiro v2 em produção.

## Stack

React, TypeScript, Vite, Ant Design, Tailwind, Radix, TanStack Query, Supabase, Postgres, Deno, Edge Functions, NF-e (Brasil NFe), Asaas, Chatwoot, OpenAI, Playwright, Vitest, GitHub Actions.
