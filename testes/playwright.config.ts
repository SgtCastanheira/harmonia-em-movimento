import { defineConfig, devices } from '@playwright/test';

// Alvo dos testes: o próprio site da Harmonia. Padrão = servidor local (ng serve, porta 4200).
// Site publicado: APP_URL=https://sgtcastanheira.github.io/harmonia-em-movimento/ npm test
const ALVOS_PERMITIDOS = ['localhost', '127.0.0.1', 'sgtcastanheira.github.io'];
const alvo = (process.env.APP_URL || 'http://localhost:4200/').replace(/\/?$/, '/');

// Trava de segurança: estes testes sondam caminhos sensíveis e injetam cargas de teste.
// Só podem rodar contra o próprio site, nunca contra terceiros.
if (!ALVOS_PERMITIDOS.includes(new URL(alvo).hostname)) {
  throw new Error(`APP_URL "${alvo}" não é um alvo autorizado. Permitidos: ${ALVOS_PERMITIDOS.join(', ')}.`);
}

// Em Firefox e Safari (WebKit) rodam os testes de funcionamento e de layout; o resto é específico do Chrome.
const OUTROS_NAVEGADORES = ['funcional/**/*.spec.ts', 'responsivo/**/*.spec.ts'];

export default defineConfig({
  testDir: '.',
  testIgnore: ['**/node_modules/**', 'desempenho/**'],
  outputDir: 'relatorios/resultados',
  fullyParallel: true,
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 3,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'relatorios/html' }]],
  use: { baseURL: alvo, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], channel: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'celular-chrome', use: { ...devices['Pixel 7'], channel: 'chromium' } },
    { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'] }, testMatch: OUTROS_NAVEGADORES },
    { name: 'iphone-safari', use: { ...devices['iPhone 14'] }, testMatch: OUTROS_NAVEGADORES },
  ],
});
