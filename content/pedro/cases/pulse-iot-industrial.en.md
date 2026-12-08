---
titulo: "Pulse: industrial IoT from sensor to database"
cliente: "Copel (printing and textile manufacturer)"
periodo: "Feb 2026 to Dec 2026"
status: "producao"
revisao_pedro: pendente
stack: ["ESP32", "FreeRTOS", "LittleFS", "MQTT", "Mosquitto", "Python", "Postgres", "RLS", "Docker", "Docker Swarm", "GitHub Actions", "Playwright", "k6", "PWA"]
evidencias: ["pulse-firmware-v1-0", "pulse-firmware-v1-2-freertos", "pulse-firmware-v1-3-v1-4", "pulse-firmware-v1-5-buffer-flash", "pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-mvp-desmontado", "pulse-subcontagem-firmware-v1-9", "pulse-piloto-novo-fabrica", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2", "pulse-cadastro-maquinas-auditoria", "gestao-nr10-nr12-quadro-de-comando"]
familias: ["B", "A"]
resumo: "Loom production counting from sensor to database: ESP32 firmware v1.0 to v1.9, MQTT, Postgres with RLS. Card p95 from 400–480 ms to 155–222 ms; v1.0.0 in 15 h; undercounting in the field, in validation."
---

**In one line:** from the inductive sensor to the machine card on screen, all mine: ESP32 gateway firmware (v1.0 to v1.9), MQTT broker on my own server, multi-company database and a live plant view. Card read p95 fell from 400–480 ms to 155–222 ms (155, 142 and 159 ms in the second round), without changing the target.

## Context

Monitor loom production at Copel (printing and textile manufacturer) with sensors, without relying on manual logging. The idea came in January 2026, and I learned electronics from scratch: sensor, firmware, enclosure and soldering. The ESP32 gateway firmware v1.0 is from Feb 3, 2026. In April 2026 I presented the system in a talk at Sindigráfica-CE. Before any monitoring sensor, on May 25, 2026, I reorganized the control panel of an old machine: wiring with no standard, a failing push-button and maintenance based on the operator's memory became labeled wiring and an accessible emergency stop, following NR-10 and NR-12 principles (not a formal report or a certification).

## Problem

Make production counting reliable on a real machine, end to end: pulse at the sensor, message, database, machine state on screen. The bench test does not reproduce the factory floor: what matters shows up after days of operation.

## Constraints

- Factory in operation: the equipment sits on the floor, with a network that drops. The gateway's flash buffer exists for this (about 8 days on v1.5 and about 4 days, offline, on v1.8 with 25 inputs).
- The count has to match the manual count; only a field check proves that.
- Data from more than one company in the same database, with enforced isolation (RLS).
- A numeric p95 target on card reads, treated as an acceptance criterion, not a suggestion.

## Decisions and trade-offs

- **Firmware in stages, with date and scope.** v1.0 over HTTPS (Feb 3, 2026), v1.2 with queue and FreeRTOS tasks (Feb 10), v1.3 and v1.4 with 4 and 8 inputs and a 60 s bucket (Mar 23), v1.5 with 16 channels and persistent flash buffer (Jul 11), v1.6 written for MQTT but not flashed to hardware (Jul 14), v1.7 on the bench, v1.8 with 25 inputs in the field (Oct 20 and 21, 2026, gateway 1 only; gateway 2 got v1.7).
- **MQTT broker (Mosquitto) on my own server** and an MQTT-to-Postgres collector in Python, in two containers. Cost: I operate the infrastructure.
- **Rebuild Pulse as its own product** on Nov 25, 2026: I mapped the old module inside the SGI, wrote the specification with the decisions closed and a 20-session plan, and turned off the old module's schedules, paused and not deleted.
- **Do not change the p95 target; change the design.** Two changes, each in one PR, and a new measurement after each.
- **Deploy over SSH with an ephemeral token and a backup**, and any production change made outside the pipeline becomes a record of what was done, when, with which backup and how to undo it (registration of 29 colors in the database, on Dec 1, 2026).

## Architecture

An inductive sensor, 8-input modules and an ESP32 gateway (FreeRTOS, queue, flash buffer) publish over MQTT to the broker. The collector writes to Postgres; the raw layer is partitioned. A worker computes states and production in layers with a watermark and keeps a read model of the cards. The API serves the live plant view over SSE, with RLS enforced per company, role-based login, operator PIN and administrator TOTP. Image, Docker Swarm stack, CI with E2E on an ephemeral stack (Playwright) and a capacity study with k6.

## What broke and how I fixed it

- **Eight-loom MVP taken apart.** The first sensor test, which counted production on eight looms, was taken apart on Aug 28, 2026, with cabling and board removed. The next pilot was built from scratch and is the deployment that remains in the factory.
- **Undercounting and boot loops.** The bench test did not catch it. After days with the gateways on the factory floor, the count was below the average the MVP had been getting. The first hypothesis was pulse loss before reaching the gateway; comparing the previous code with the new code pointed to weaknesses inside the firmware itself. After four or five days of operation, the gateway went into a boot loop and stopped sending. I reviewed the code several times and flashed v1.9 on both gateways on Nov 18, 2026, at the end of the shift. The first readings pointed to the earlier range, with partial support. Field validation started on Nov 19; the formal check, counting by hand and comparing with the database, is still pending: {{PREENCHER: manual count versus database to close the v1.9 validation (feed #80 says the formal check is still pending)}}
- **p95 above target.** The first measurement, on Nov 26, 2026, came in between 400 and 480 ms. First change: the worker started keeping the card read model, and p95 dropped to 191, 191 and 222 ms in the three scenarios. Second: output data started to arrive ready on the machine card, and p95 settled at 155, 142 and 159 ms. The measurements are in the commit titles, and retention was decided in an ADR.
- **Time zone failure in E2E.** A test failed because of time zone; it now runs with the browser in the company's time zone, like the real tablets (v1.1.0).

## Result

- Card p95: from 400–480 ms to 155–222 ms (191, 191 and 222 ms after the read model; 155, 142 and 159 ms after the output data arrived ready on the card).
- Pulse v1.0.0 published about 15 hours after the first commit of the new repository, in a 20-session plan (S01 to S20); then tags v1.1.0, v1.2.0, v1.2.1 and v1.2.2 and ADRs 011 to 013, driven by factory use.
- Machine registry and the Color variable (29 polypropylene and polyester colors) with an audit record and a backup before the SQL.
- New sensor pilot deployed in the factory in Nov 2026; machines with a working sensor: {{PREENCHER: number of machines with a working sensor (feed #81 says "part of the machines", with no number)}}
- Firmware v1.9 still in field validation (above).

## Stack

ESP32, FreeRTOS, LittleFS, MQTT (Mosquitto), Python, Postgres with RLS, Docker and Docker Swarm, GitHub Actions, Playwright, k6, PWA.
