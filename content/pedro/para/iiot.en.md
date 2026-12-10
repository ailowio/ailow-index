---
familia: "iiot"
titulo: "Industrial IoT / Industry 4.0"
por_que_eu:
  - "From sensor to database, on a real machine: ESP32 firmware from v1.0 (Feb 3, 2026) to v1.9 in validation, MQTT broker (Mosquitto) on my own server, TypeScript MQTT connector into Postgres (the old Python collector is legacy) and a live plant view, with the interface public since Dec 8, 2026."
  - "I measured and improved without changing the target: machine-card p95 from 400–480 ms to 155–222 ms (155, 142 and 159 ms in the second round)."
  - "I report the field failure: undercounting and boot loops after days of operation, which the bench test did not catch; v1.9 flashed on Nov 18, 2026 and in validation."
requisitos:
  - requisito: "MQTT"
    cobertura: "forte"
    evidencias: ["pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0"]
  - requisito: "SQL and databases"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "pulse-cadastro-maquinas-auditoria", "sgi-estoque-ledger"]
  - requisito: "DevOps for OT: containers and Linux"
    cobertura: "forte"
    evidencias: ["pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-broker-mqtt-firmware-v1-6"]
  - requisito: "Embedded firmware (ESP32, FreeRTOS, flash buffer)"
    cobertura: "forte"
    evidencias: ["pulse-firmware-v1-2-freertos", "pulse-firmware-v1-5-buffer-flash", "pulse-firmware-v1-8"]
  - requisito: "IIoT platforms and SCADA"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "Python"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres"]
  - requisito: "Time-series databases and historians"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "MES and Unified Namespace (mentioned in the responsibilities)"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Intermediate to advanced English"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Cloud, especially AWS (nice to have)"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Bachelor's degree in Computer Science, Engineering or a related field"
    cobertura: "lacuna"
    evidencias: ["formacao-ufc-administracao"]
cases: ["pulse-iot-industrial", "agentes-ia-operacao", "gestao-aquisicao-relayout"]
---

Industrial IoT is the area where my depth is greatest: I know the machine, the sensor, the operator and the database, because all four are in the same factory. The requirements above come from an IIoT Engineer (junior to mid-level) job description I read; the coverage column says what is strong, partial or a gap.

Safety comes before measuring: on May 25, 2026 I reorganized the control panel of an old machine, following NR-10 and NR-12 principles. It is not a formal report or a certification.

## What is still missing and the plan

| Gap | What I do | Evidence that goes on this site | Deadline |
|---|---|---|---|
| SCADA, historian and Unified Namespace | Document Pulse in IIoT vocabulary (topic hierarchy in the unified-namespace pattern, without publishing real topics; retention as a historian) and integrate an open SCADA, in a lab, reading from the broker | New section in the Pulse case and an entry in the lab diary | Feb 6, 2027 |
| Cloud (AWS) | Move the MQTT-to-Postgres collector, with synthetic data, to a managed cloud, with minimal IAM | Diary entry with a public repository and measured cost | Feb 6, 2027 |
| Python as a primary language | New pieces of the plan (RAG, dbt) in Python, with tests and typing | Public repositories in the diary | Mar 8, 2027 |
| Formal degree in Computing or Engineering | Does not close in 90 days. My education is Business Administration (UFC, 2021) and an MBA (FGV); field firmware work and documented diagnosis make up for it. Evaluate a recognized technical certification | This page; the certification, if done, goes under Education | decision by Mar 8, 2027 |
| Firmware v1.9 check | Count by hand and compare with the database to close the validation | Update to the diary entry and to the Pulse case | Next 60 days |
