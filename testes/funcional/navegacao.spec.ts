import { expect, test } from '@playwright/test';
import { Site } from '../apoio/site';

const SECOES = [
  { rotulo: 'A Clínica', id: 'clinica' },
  { rotulo: 'Especialidades', id: 'especialidades' },
  { rotulo: 'Pilates', id: 'pilates' },
  { rotulo: 'Estrutura', id: 'estrutura' },
  { rotulo: 'Convênios', id: 'convenios' },
  { rotulo: 'Localização', id: 'localizacao' },
];

test.describe('Navegação pelo menu e pelo rodapé', () => {
  for (const s of SECOES) {
    test(`"${s.rotulo}" leva à seção e a encaixa sob o cabeçalho, vindo do topo`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir();
      await site.irPara(s.rotulo);
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
      await site.aguardarEncaixe(s.id, 2, 'distância entre o topo da seção e o cabeçalho');
      await expect(page.getByRole('menuitem'), 'o menu fecha depois da escolha').toHaveCount(0);
    });

    test(`"${s.rotulo}" também funciona vindo do fim da página`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir();
      await site.rolarPara('fim');
      await site.irPara(s.rotulo);
      await site.aguardarEncaixe(s.id);
    });

    test(`o link "${s.rotulo}" do rodapé leva à mesma seção`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir();
      await site.rolarPara('fim');
      await page.getByRole('navigation', { name: 'Rodapé' }).getByRole('link', { name: s.rotulo, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
      await site.aguardarEncaixe(s.id);
    });
  }

  test('"Planos" abre a página de planos', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.irPara('Planos');
    await expect(page).toHaveURL(/planos-pilates/);
    await expect(page.locator('app-root h1')).toHaveText('Planos de Pilates');
    await expect(page).toHaveTitle(/Planos de Pilates/);
  });

  test('da página de planos, os itens do menu voltam à página inicial já na seção certa', async ({ page }) => {
    const site = new Site(page);
    for (const s of SECOES.filter(x => x.id === 'clinica' || x.id === 'localizacao')) {
      await site.abrir('planos-pilates');
      await site.irPara(s.rotulo);
      await expect(page.locator('app-root h1')).toContainText('Saúde que Inspira');
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
      await site.aguardarEncaixe(s.id, 2, `seção "${s.rotulo}" vinda de outra página`);
    }
  });

  test('a logomarca leva ao topo da página inicial', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.rolarPara('fim');
    await page.getByRole('link', { name: /Harmonia em Movimento/ }).first().click();
    await expect.poll(() => page.evaluate(() => scrollY), { message: 'posição de rolagem depois de tocar na logomarca', timeout: 10_000 }).toBeLessThanOrEqual(4);
    await site.aguardarRolagemParar();
    expect(await page.evaluate(() => scrollY), 'posição de rolagem (depois de assentar)').toBeLessThanOrEqual(4);
  });

  test('"Pular para o conteúdo" leva ao conteúdo principal', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await page.getByRole('link', { name: 'Pular para o conteúdo' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
    await site.aguardarEncaixe('conteudo');
  });
});

test.describe('Endereços e histórico do navegador', () => {
  test('abrir um endereço já com a âncora (como num link compartilhado) encaixa a seção sob o cabeçalho', async ({ page }) => {
    const site = new Site(page);
    await page.goto('#localizacao');
    await expect(page.locator('app-root h1').first()).toBeVisible();
    await site.aguardarEncaixe('localizacao');
  });

  test('um endereço que não existe volta para a página inicial', async ({ page }) => {
    await page.goto('esta-pagina-nao-existe');
    await expect(page.locator('app-root h1').first()).toContainText('Saúde que Inspira');
    expect(new URL(page.url()).pathname.endsWith('esta-pagina-nao-existe'), 'o endereço inexistente é trocado pelo da página inicial').toBe(false);
  });

  test('o botão voltar do navegador devolve a página e a posição de rolagem', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.rolarPara(3000);
    const antes = await page.evaluate(() => scrollY);
    await site.irPara('Planos');
    await expect(page.locator('app-root h1')).toHaveText('Planos de Pilates');
    await page.goBack();
    await expect(page.locator('app-root h1')).toContainText('Saúde que Inspira');
    await site.aguardarRolagemParar();
    expect(Math.abs((await page.evaluate(() => scrollY)) - antes), 'diferença de posição depois de voltar').toBeLessThanOrEqual(150);
    await page.goForward();
    await expect(page.locator('app-root h1')).toHaveText('Planos de Pilates');
  });

  test('todo link interno com âncora aponta para um elemento que existe', async ({ page, baseURL }) => {
    const site = new Site(page);
    await site.abrir();
    await site.coletarLinks();
    await site.abrir('planos-pilates');
    await site.coletarLinks();

    const base = new URL(baseURL!).pathname;
    const idsPorPagina = new Map<string, Set<string>>();
    for (const l of site.links) {
      const u = new URL(l.href);
      if (!l.mesmaOrigem || u.hash.length < 2) continue;
      const pagina = u.pathname.slice(base.length).replace(/\/$/, '');
      idsPorPagina.set(pagina, (idsPorPagina.get(pagina) ?? new Set()).add(decodeURIComponent(u.hash.slice(1))));
    }
    expect(idsPorPagina.size, 'páginas com links de âncora').toBeGreaterThan(0);
    const faltando: string[] = [];
    for (const [pagina, ids] of idsPorPagina) {
      await site.abrir(pagina);
      for (const id of ids) {
        if ((await page.locator(`[id="${id}"]`).count()) !== 1) faltando.push(`/${pagina}#${id}`);
      }
    }
    expect(faltando, 'âncoras sem destino (ou com destino repetido)').toEqual([]);
  });
});
