import { defineConfig } from "@playwright/test";

// E2E contra o build de produção (L-0025): `astro build` + `astro preview`, igual ao CI.
// Porta fixa; nunca reaproveita servidor (evita testar build velho).
// Rodada 3: E2E_PORTA/E2E_PORTA_PEDRO deixam duas worktrees rodarem E2E ao mesmo tempo (L-0012); o padrão não muda.
const PORTA = Number(process.env.E2E_PORTA ?? 4329);
const BASE = `http://127.0.0.1:${PORTA}`;

// W1-e: subdomínio pedro. O dist-pedro é servido por scripts/servir-estatico.mjs (Node puro) na 4330, para não
// disputar o `astro preview` (só admite um por projeto, L-0012). Os testes ficam em e2e/pedro/.
const PORTA_PEDRO = Number(process.env.E2E_PORTA_PEDRO ?? 4330);
const BASE_PEDRO = `http://127.0.0.1:${PORTA_PEDRO}`;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: BASE,
    locale: "pt-BR",
    trace: "retain-on-failure",
  },
  projects: [
    // Os projetos do site ignoram e2e/pedro/ (esses testes têm o baseURL próprio, abaixo).
    { name: "celular-360", testIgnore: "pedro/**", use: { browserName: "chromium", viewport: { width: 360, height: 640 } } },
    { name: "desktop-1280", testIgnore: "pedro/**", use: { browserName: "chromium", viewport: { width: 1280, height: 800 } } },
    {
      name: "pedro-390",
      testMatch: "pedro/**/*.e2e.ts",
      use: { baseURL: BASE_PEDRO, browserName: "chromium", viewport: { width: 390, height: 844 } },
    },
    {
      name: "pedro-1440",
      testMatch: "pedro/**/*.e2e.ts",
      use: { baseURL: BASE_PEDRO, browserName: "chromium", viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: [
    {
      command: `npx astro build && npx astro preview --host 127.0.0.1 --port ${PORTA}`,
      url: BASE,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { ASTRO_TELEMETRY_DISABLED: "1" },
    },
    {
      // Sobe depois do primeiro (o Playwright inicia os servidores em ordem): dois builds do Astro ao mesmo tempo
      // disputariam a pasta .astro/.
      command: `npm run build:pedro && node scripts/servir-estatico.mjs dist-pedro ${PORTA_PEDRO}`,
      url: BASE_PEDRO,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { ASTRO_TELEMETRY_DISABLED: "1" },
    },
  ],
});
