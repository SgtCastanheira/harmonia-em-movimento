import { expect, test, type Page } from '@playwright/test';
import { Site } from '../../pages/Harmonia/Site';

/** Depois da primeira visita o service worker assume a aba: recarrega e espera o controle. */
async function esperarControle(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
}

const itensDoCache = (page: Page) =>
  page.evaluate(async () => {
    const saida: { url: string; metodo: string }[] = [];
    for (const nome of await caches.keys()) {
      for (const r of await (await caches.open(nome)).keys()) saida.push({ url: r.url, metodo: r.method });
    }
    return saida;
  });

test.describe('Service worker (modo aplicativo e uso sem internet)', () => {
  test('registra com escopo restrito ao caminho do site', async ({ page, baseURL }) => {
    const site = new Site(page);
    await site.abrir();
    const escopo = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    expect(escopo, 'o escopo não pode ser mais amplo que o endereço do site').toBe(baseURL);
  });

  test('só guarda no cache o que é do próprio site e veio de pedidos GET', async ({ page, baseURL }) => {
    const site = new Site(page);
    await site.abrir();
    await esperarControle(page);
    await site.rolarAteOFim();
    const itens = await itensDoCache(page);
    expect(itens.length, 'o cache deve ter o conteúdo do site').toBeGreaterThan(0);
    const origem = new URL(baseURL!).origin;
    const fora = itens.filter(i => !i.url.startsWith(origem) || i.metodo !== 'GET');
    expect(fora, 'itens do cache de outra origem ou que não são GET').toEqual([]);
  });

  test('não guarda no cache respostas de erro (404/500)', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await esperarControle(page);
    const caminho = `assets/nao-existe-${Date.now()}.json`;
    const status = await page.evaluate(async c => (await fetch(c, { headers: { Accept: 'application/json' } })).status, caminho);
    test.skip(status < 400, 'o servidor deste ambiente não devolveu erro para um arquivo inexistente');
    // Espera negativa: dá tempo de uma gravação indevida acontecer antes de conferir que não houve nenhuma.
    await page.waitForTimeout(600);
    const guardado = await page.evaluate(async c => (await caches.match(c)) !== undefined, caminho);
    expect(guardado, `a resposta ${status} de "${caminho}" não pode ficar no cache`).toBe(false);
  });

  test('a página já visitada abre sem internet', async ({ page, context }) => {
    const site = new Site(page);
    await site.abrir();
    await esperarControle(page);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('app-root h1').first()).toBeVisible();
  });

  test('uma rota ainda não visitada também abre sem internet', async ({ page, context }) => {
    const site = new Site(page);
    await site.abrir();
    await esperarControle(page);
    await context.setOffline(true);
    await page.goto('planos-pilates');
    await expect(page.locator('app-root h1').first()).toContainText('Planos');
  });
});
