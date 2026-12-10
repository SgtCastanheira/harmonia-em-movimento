import { expect, test } from '@playwright/test';
import { Site } from '../apoio/site';

type Icone = { src: string; sizes: string; type?: string; purpose?: string };

/** Lê largura e altura de um PNG direto do cabeçalho do arquivo. */
function dimensoesDoPng(bytes: Buffer) {
  const assinatura = bytes.subarray(0, 8).toString('hex');
  expect(assinatura, 'o arquivo deve ser um PNG de verdade').toBe('89504e470d0a1a0a');
  return { largura: bytes.readUInt32BE(16), altura: bytes.readUInt32BE(20) };
}

test.describe('Instalação como aplicativo (PWA)', () => {
  test.describe('manifesto', () => {
    test('campos exigidos para o navegador oferecer a instalação', async ({ page, request, baseURL }) => {
      await new Site(page).abrir();
      const href = await page.locator('link[rel="manifest"]').getAttribute('href');
      expect(href, 'o <head> precisa apontar o manifesto').toBeTruthy();
      const manifestoURL = new URL(href!, page.url());
      const r = await request.get(manifestoURL.toString());
      expect(r.status()).toBe(200);
      expect(r.headers()['content-type']).toMatch(/json|manifest/);
      const m = await r.json();

      expect(m.name).toBe('Harmonia em Movimento');
      expect(m.short_name.length, 'nome curto cabe embaixo do ícone').toBeLessThanOrEqual(12);
      expect(m.lang).toBe('pt-BR');
      expect(m.display).toMatch(/standalone|fullscreen|minimal-ui/);
      expect(m.description).toBeTruthy();
      expect(m.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(m.background_color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(m.theme_color.toLowerCase(), 'a cor do manifesto deve ser a mesma da <meta theme-color>').toBe(((await page.locator('meta[name="theme-color"]').getAttribute('content')) ?? '').toLowerCase());

      // O endereço inicial e o escopo têm de ficar dentro da pasta do site (que em produção é um subcaminho).
      const inicio = new URL(m.start_url, manifestoURL);
      const escopo = new URL(m.scope, manifestoURL);
      expect(inicio.toString().startsWith(escopo.toString()), 'start_url dentro do escopo').toBe(true);
      expect(escopo.toString().startsWith(baseURL!), 'escopo dentro do site').toBe(true);
      expect((await request.get(inicio.toString())).status(), 'start_url abre').toBe(200);
    });

    test('ícones existem, são PNG e têm o tamanho que o manifesto declara', async ({ page, request }) => {
      await new Site(page).abrir();
      const manifestoURL = new URL((await page.locator('link[rel="manifest"]').getAttribute('href'))!, page.url());
      const m = await (await request.get(manifestoURL.toString())).json();
      const icones: Icone[] = m.icons;
      const tamanhos = icones.map(i => i.sizes);
      expect(tamanhos, 'o Chrome exige ao menos 192×192 e 512×512').toEqual(expect.arrayContaining(['192x192', '512x512']));
      for (const icone of icones) {
        const r = await request.get(new URL(icone.src, manifestoURL).toString());
        expect(r.status(), icone.src).toBe(200);
        const { largura, altura } = dimensoesDoPng(await r.body());
        const [w, h] = icone.sizes.split('x').map(Number);
        expect({ largura, altura }, `${icone.src}: tamanho real × declarado`).toEqual({ largura: w, altura: h });
      }
    });

    test('ícone do iPhone (apple-touch-icon) tem 180×180', async ({ page, request }) => {
      await new Site(page).abrir();
      const href = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
      const r = await request.get(new URL(href!, page.url()).toString());
      expect(r.status()).toBe(200);
      expect(dimensoesDoPng(await r.body())).toEqual({ largura: 180, altura: 180 });
    });
  });

  test.describe('service worker e uso sem internet', () => {
    test('registra o service worker no escopo do site e passa a controlar a página', async ({ page, baseURL }) => {
      await new Site(page).abrir();
      await page.evaluate(() => navigator.serviceWorker.ready);
      const escopo = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope);
      expect(escopo).toBe(baseURL);
      await page.reload();
      expect(await page.evaluate(() => !!navigator.serviceWorker.controller), 'depois de recarregar, o service worker controla a página').toBe(true);
    });

    test('depois da primeira visita, a página inicial reabre sem internet', async ({ page, context }) => {
      const site = new Site(page);
      await site.abrir();
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload(); // agora controlada pelo service worker: os arquivos passam a entrar no cache
      await site.abrir();
      await site.rolarAteOFim();
      await page.waitForTimeout(500); // as gravações no cache terminam em segundo plano

      const guardados = await page.evaluate(async () => {
        const nomes = await caches.keys();
        const urls: string[] = [];
        for (const n of nomes) for (const req of await (await caches.open(n)).keys()) urls.push(new URL(req.url).pathname);
        return urls;
      });
      expect(guardados.some(u => /\.js$/.test(u)), 'scripts no cache').toBe(true);
      expect(guardados.some(u => /\.css$/.test(u)), 'estilos no cache').toBe(true);
      expect(guardados.some(u => /\.(jpe?g|png|webp)$/.test(u)), 'imagens no cache').toBe(true);

      await context.setOffline(true);
      await page.reload();
      await expect(page.locator('app-root h1').first(), 'a página inicial abre sem internet').toBeVisible();
      await expect(page.locator('app-root h1').first()).toContainText('Saúde que Inspira');

      // Navegação interna e recarga direto na página de planos, ainda sem internet.
      await site.irPara('Planos');
      await expect(page.locator('app-root h1').first()).toContainText('Planos de');
      await page.reload();
      await expect(page.locator('app-root h1').first(), 'a página de planos recarrega sem internet').toContainText('Planos de');
      await context.setOffline(false);
    });
  });
});
