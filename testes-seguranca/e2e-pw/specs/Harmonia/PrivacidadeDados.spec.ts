import { expect, test } from '@playwright/test';
import { CHAVE_DE_AVISOS, ORIGENS_EXTERNAS_DE_RECURSO, PREFIXO_DO_MAPA } from '../../fixtures/Harmonia/alvos';
import { Site } from '../../pages/Harmonia/Site';

const ROTAS = ['', 'planos-pilates'];

test.describe('Privacidade e dados da pessoa', () => {
  for (const rota of ROTAS) {
    test(`"${rota || 'início'}" só conversa com o próprio site e com as fontes do Google`, async ({ page, baseURL }) => {
      const origem = new URL(baseURL!).origin;
      const origens = new Set<string>();
      page.on('request', r => {
        if (r.frame() !== page.mainFrame()) return; // pedidos de dentro do mapa são do Google, tratados no teste do quadro
        const u = new URL(r.url());
        if (u.protocol === 'http:' || u.protocol === 'https:') origens.add(u.origin);
      });
      const site = new Site(page);
      await site.abrir(rota);
      await site.rolarAteOFim();
      const inesperadas = [...origens].filter(o => o !== origem && !ORIGENS_EXTERNAS_DE_RECURSO.includes(o));
      expect(inesperadas, 'origens externas fora da lista (rastreadores, CDNs, anúncios)').toEqual([]);
      test.info().annotations.push({ type: 'privacidade', description: `origens externas contatadas: ${[...origens].filter(o => o !== origem).join(', ') || 'nenhuma'}` });
    });

    test(`"${rota || 'início'}" não carrega nada por HTTP simples quando o site é HTTPS`, async ({ page, baseURL }) => {
      test.skip(new URL(baseURL!).protocol !== 'https:', 'só vale para o site publicado');
      const inseguros: string[] = [];
      page.on('request', r => {
        if (r.url().startsWith('http://')) inseguros.push(r.url());
      });
      const site = new Site(page);
      await site.abrir(rota);
      await site.rolarAteOFim();
      expect(inseguros, 'pedidos sem HTTPS (conteúdo misto)').toEqual([]);
    });

    test(`"${rota || 'início'}" não tem campos para digitar dados pessoais`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir(rota);
      const campos = await page.locator('input:not([type=hidden]), textarea, select, form').count();
      expect(campos, 'o contato é só pelo WhatsApp: não deve haver formulário').toBe(0);
    });
  }

  test('o único quadro incorporado é o mapa do Google', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.rolarAteOFim();
    const quadros = page.locator('iframe');
    await expect(quadros).toHaveCount(1);
    await expect(quadros.first()).toHaveAttribute('src', new RegExp(`^${PREFIXO_DO_MAPA.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`));
    await expect(quadros.first()).toHaveAttribute('title', /mapa/i);
  });

  test('o site não grava cookies próprios', async ({ page, context, baseURL }) => {
    const site = new Site(page);
    await site.abrir();
    await site.rolarAteOFim();
    await page.getByRole('button', { name: /avisos e promo/i }).click();
    expect(await context.cookies(baseURL!), 'cookies do próprio site').toEqual([]);
  });

  test('o armazenamento local guarda só o controle dos avisos já lidos', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await page.getByRole('button', { name: /avisos e promo/i }).click();
    await expect(page.locator('.cdk-overlay-pane')).toBeVisible();
    await page.keyboard.press('Escape');
    const guardado = await page.evaluate(async () => ({
      local: Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])),
      sessao: sessionStorage.length,
      bancos: (await indexedDB.databases()).length,
    }));
    expect(Object.keys(guardado.local), 'chaves do localStorage').toEqual([CHAVE_DE_AVISOS]);
    const ids = JSON.parse(guardado.local[CHAVE_DE_AVISOS] ?? '[]') as unknown[];
    expect(Array.isArray(ids) && ids.every(id => typeof id === 'string' && /^[a-z0-9_-]+$/i.test(id)), 'só identificadores de aviso').toBe(true);
    expect(guardado.sessao, 'sessionStorage').toBe(0);
    expect(guardado.bancos, 'bancos IndexedDB').toBe(0);
  });
});
