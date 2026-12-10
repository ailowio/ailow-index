---
familia: "iiot"
titulo: "Industrial IoT / Indústria 4.0"
por_que_eu:
  - "Do sensor ao banco, em máquina real: firmware ESP32 da v1.0 (03/02/2026) à v1.9 em validação, broker MQTT (Mosquitto) em servidor próprio, conector MQTT em TypeScript para o Postgres (o coletor antigo, em Python, é legado) e planta ao vivo, com a interface pública desde 08/12/2026."
  - "Medi e melhorei sem mexer na meta: p95 dos cartões de máquina de 400 a 480 ms para 155 a 222 ms (155, 142 e 159 ms na segunda rodada)."
  - "Conto a falha de campo: subcontagem e reinício em loop depois de dias de operação, que o teste de bancada não pegou; v1.9 gravada em 18/11/2026 e em validação."
requisitos:
  - requisito: "MQTT"
    cobertura: "forte"
    evidencias: ["pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0"]
  - requisito: "SQL e bancos de dados"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "pulse-cadastro-maquinas-auditoria", "sgi-estoque-ledger"]
  - requisito: "DevOps para OT: containers e Linux"
    cobertura: "forte"
    evidencias: ["pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-broker-mqtt-firmware-v1-6"]
  - requisito: "Firmware embarcado (ESP32, FreeRTOS, buffer em flash)"
    cobertura: "forte"
    evidencias: ["pulse-firmware-v1-2-freertos", "pulse-firmware-v1-5-buffer-flash", "pulse-firmware-v1-8"]
  - requisito: "Plataformas IIoT e SCADA"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "Python"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres"]
  - requisito: "Bancos de séries temporais e historiadores"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "MES e Unified Namespace (citados nas responsabilidades)"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Inglês intermediário a avançado"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Nuvem, em especial AWS (diferencial)"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Bacharelado em Ciência da Computação, Engenharia ou área relacionada"
    cobertura: "lacuna"
    evidencias: ["formacao-ufc-administracao"]
cases: ["pulse-iot-industrial", "agentes-ia-operacao", "gestao-aquisicao-relayout"]
---

Industrial IoT é o recorte em que a minha profundidade é maior: conheço a máquina, o sensor, o operador e o banco, porque os quatro estão na mesma fábrica. Os requisitos acima vêm da descrição de uma vaga de IIoT Engineer (júnior a pleno) que li; a coluna de cobertura diz o que é forte, parcial ou lacuna.

Segurança vem antes de medir: em 25/05/2026 reorganizei o quadro de comando de uma máquina antiga, nos princípios das NR-10 e NR-12. Não é laudo nem certificação.

## O que ainda falta e o plano

| Lacuna | O que faço | Evidência que vai para este site | Prazo |
|---|---|---|---|
| SCADA, historiador e Unified Namespace | Documentar o Pulse no vocabulário de IIoT (hierarquia de tópicos no padrão de namespace unificado, sem publicar tópicos reais; retenção como historiador) e integrar um SCADA aberto, em laboratório, lendo do broker | Seção nova no case do Pulse e entrada no diário do laboratório | 06/02/2027 |
| Nuvem (AWS) | Levar o coletor MQTT para Postgres, com dados sintéticos, a uma nuvem gerenciada, com IAM mínimo | Entrada no diário com repositório público e custo medido | 06/02/2027 |
| Python como linguagem principal | Peças novas do plano (RAG, dbt) em Python, com testes e tipagem | Repositórios públicos no diário | 08/03/2027 |
| Título formal em Computação ou Engenharia | Não fecha em 90 dias. Minha formação é Administração (UFC, 2021) e MBA (FGV); compensa o firmware em campo e o diagnóstico documentado. Avaliar uma certificação técnica reconhecida | Esta página; a certificação, se feita, entra em Formação | decisão até 08/03/2027 |
| Conferência da v1.9 do firmware | Contar à mão e comparar com o banco para fechar a validação | Atualização da entrada do diário e do case do Pulse | Próximos 60 dias |
