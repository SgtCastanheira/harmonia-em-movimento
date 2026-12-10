import { defineConfig, devices } from '@playwright/test';

// Alvo dos testes: o próprio site da Harmonia. Padrão = servidor local (ng serve).
// Para o site publicado: APP_URL=https://sgtcastanheira.github.io/harmonia-em-movimento/ npm test
const ALVOS_PERMITIDOS = ['localhost', '127.0.0.1', 'sgtcastanheira.github.io'];
const alvo = (process.env.APP_URL || 'http://localhost:4200/').replace(/\/?$/, '/');

// Trava de segurança: estes testes sondam caminhos sensíveis e injetam cargas de teste.
// Só podem rodar contra sistemas que são nossos, nunca contra terceiros.
if (!ALVOS_PERMITIDOS.includes(new URL(alvo).hostname)) {
  throw new Error(`APP_URL "${alvo}" não é um alvo autorizado. Permitidos: ${ALVOS_PERMITIDOS.join(', ')}.`);
}

export default defineConfig({
  testDir: './e2e-pw/specs',
  fullyParallel: true,
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 2,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: alvo,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'Harmonia', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'Harmonia-celular', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
});
