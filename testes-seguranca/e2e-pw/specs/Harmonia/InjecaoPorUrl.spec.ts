import { expect, test } from '@playwright/test';
import { CARGAS_DE_INJECAO, SINAIS_DE_REFLEXO } from '../../fixtures/Harmonia/alvos';
import { Site } from '../../pages/Harmonia/Site';

async function verificarSemExecucao(site: Site) {
  const { page } = site;
  await page.waitForLoadState('networkidle');
  expect(site.dialogos, 'nenhum alert/confirm/prompt pode abrir').toEqual([]);
  expect(site.erros, 'nenhum erro de JavaScript na página').toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: unknown }).__pwned), 'a carga não pode ter executado').toBeUndefined();
  const html = await page.content();
  for (const sinal of SINAIS_DE_REFLEXO) expect(html, `a carga não pode aparecer como HTML (${sinal})`).not.toContain(sinal);
  expect(await page.locator('img[src="x"], svg[onload], iframe[srcdoc]').count(), 'nenhum elemento injetado').toBe(0);
}

test.describe('Injeção por endereço (URL)', () => {
  for (const [i, carga] of CARGAS_DE_INJECAO.entries()) {
    test(`carga ${i + 1} na consulta e no fragmento não executa nem aparece na página`, async ({ page }) => {
      const site = new Site(page);
      const q = encodeURIComponent(carga);
      await page.goto(`?q=${q}&utm_source=${q}#${q}`);
      await expect(page.locator('app-root h1').first()).toBeVisible();
      await verificarSemExecucao(site);
    });

    test(`carga ${i + 1} no caminho cai na página inicial sem refletir o texto`, async ({ page, baseURL }) => {
      const site = new Site(page);
      await page.goto(encodeURIComponent(carga));
      await expect(page.locator('app-root h1').first()).toBeVisible();
      expect(page.url(), 'rota desconhecida volta para a página inicial').toBe(baseURL);
      await verificarSemExecucao(site);
    });
  }

  test('parâmetros de redirecionamento na URL são ignorados', async ({ page, context, baseURL }) => {
    const visitas: string[] = [];
    // Casa pelo host do pedido (a própria URL da página contém "evil.test" na consulta e não deve ser bloqueada).
    await context.route(url => url.hostname === 'evil.test', r => {
      visitas.push(r.request().url());
      return r.abort();
    });
    await page.goto('?next=https://evil.test/&redirect=//evil.test/&returnUrl=https://evil.test/&url=https://evil.test/#https://evil.test/');
    await expect(page.locator('app-root h1').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(new URL(page.url()).hostname, 'continua no mesmo site').toBe(new URL(baseURL!).hostname);
    expect(visitas, 'nenhum pedido pode sair para o endereço do teste').toEqual([]);
  });

  for (const ancora of ['a[b]c"d', '%E0%A4%A', '1abc', 'a.b', 'a b', "a'b", '(x)', '*', ':root']) {
    test(`âncora com caracteres de seletor (#${ancora}) não derruba a página`, async ({ page }) => {
      const site = new Site(page);
      await page.goto(`#${ancora}`);
      await expect(page.locator('app-root h1').first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(site.erros, 'nenhum erro de JavaScript na página').toEqual([]);
    });
  }
});
