import { expect, test } from '@playwright/test';
import { ARQUIVOS_INTERNOS, PADROES_DE_SEGREDO } from '../../fixtures/Harmonia/alvos';
import { Site } from '../../pages/Harmonia/Site';

const ehLocal = (baseURL?: string) => /^https?:\/\/(localhost|127\.0\.0\.1)/.test(baseURL ?? '');

test.describe('Exposição do site publicado', () => {
  test.skip(({ baseURL }) => ehLocal(baseURL), 'verifica só o endereço publicado (APP_URL)');

  test('arquivos internos do projeto não estão publicados', async ({ request }) => {
    const expostos: string[] = [];
    for (const { caminho, revela } of ARQUIVOS_INTERNOS) {
      const r = await request.get(caminho);
      const corpo = r.status() === 200 ? await r.text() : '';
      if (r.status() === 200 && revela.test(corpo)) expostos.push(`${caminho} (HTTP 200 com conteúdo real)`);
    }
    expect(expostos, 'arquivos que não deveriam estar públicos').toEqual([]);
  });

  test('mapas de código-fonte não estão publicados', async ({ page, request }) => {
    const site = new Site(page);
    await site.abrir();
    const arquivos = await page.$$eval('script[src], link[rel=stylesheet]', els => els.map(e => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href));
    expect(arquivos.length, 'a página deve carregar scripts e estilos').toBeGreaterThan(1);
    const expostos: string[] = [];
    for (const url of arquivos.filter(u => new URL(u).origin === new URL(page.url()).origin)) {
      const r = await request.get(`${url}.map`);
      if (r.status() === 200 && /"version"\s*:\s*3/.test(await r.text())) expostos.push(`${url}.map`);
    }
    expect(expostos, 'mapas de código-fonte acessíveis').toEqual([]);
  });

  test('nenhum segredo nem caminho do computador aparece nos arquivos publicados', async ({ page, request }) => {
    const site = new Site(page);
    await site.abrir();
    const origem = new URL(page.url()).origin;
    const arquivos = await page.$$eval('script[src], link[rel=stylesheet], link[rel=manifest]', els => els.map(e => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href));
    const alvos = new Set<string>([page.url(), new URL('sw.js', page.url()).href, ...arquivos.filter(u => new URL(u).origin === origem)]);
    const achados: string[] = [];
    for (const url of alvos) {
      const corpo = await (await request.get(url)).text();
      for (const [nome, padrao] of Object.entries(PADROES_DE_SEGREDO)) {
        if (padrao.test(corpo)) achados.push(`${nome} em ${url}`);
      }
    }
    expect(alvos.size, 'arquivos verificados').toBeGreaterThan(3);
    expect(achados, 'segredos ou dados internos nos arquivos publicados').toEqual([]);
  });

  test('o endereço sem HTTPS redireciona para HTTPS', async ({ request, baseURL }) => {
    test.skip(new URL(baseURL!).protocol !== 'https:', 'só vale para o site publicado em HTTPS');
    const r = await request.get(baseURL!.replace('https:', 'http:'), { maxRedirects: 0 });
    expect([301, 302, 307, 308]).toContain(r.status());
    expect(r.headers()['location'] ?? '').toMatch(/^https:\/\//);
  });

  test('a hospedagem avisa os navegadores para usarem sempre HTTPS (HSTS)', async ({ request, baseURL }) => {
    test.skip(new URL(baseURL!).protocol !== 'https:', 'só vale para o site publicado em HTTPS');
    const hsts = (await request.get('')).headers()['strict-transport-security'] ?? '';
    const idade = Number(/max-age=(\d+)/.exec(hsts)?.[1] ?? 0);
    expect(idade, `Strict-Transport-Security: "${hsts}"`).toBeGreaterThanOrEqual(15552000);
  });

  test('o HTML declara a política de referência (quanto da URL vai para sites externos)', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', /^(strict-origin-when-cross-origin|strict-origin|same-origin|no-referrer)$/);
  });

  // Limitação da hospedagem: o GitHub Pages não deixa configurar cabeçalhos de resposta, e a Política de
  // Segurança de Conteúdo (CSP) por <meta> exigiria tirar o script e o estilo "inline" que o build gera.
  // Fica registrado como lacuna conhecida; para resolver de vez, é preciso um proxy/CDN na frente (ex.: Cloudflare).
  test.fixme('o servidor envia CSP, X-Content-Type-Options, frame-ancestors e Permissions-Policy', async ({ request }) => {
    const h = (await request.get('')).headers();
    expect(h['content-security-policy'], 'Content-Security-Policy').toBeTruthy();
    expect(h['x-content-type-options'], 'X-Content-Type-Options').toBe('nosniff');
    expect(h['content-security-policy'] ?? h['x-frame-options'], 'frame-ancestors / X-Frame-Options').toBeTruthy();
    expect(h['permissions-policy'], 'Permissions-Policy').toBeTruthy();
  });
});
