import { expect, test, type Page } from '@playwright/test';
import { Site } from '../apoio/site';

const linkDoRodape = (page: Page, rotulo: string) => page.getByRole('navigation', { name: 'Rodapé' }).getByRole('link', { name: rotulo, exact: true });

/**
 * Empurra todo o conteúdo para baixo, como faz uma imagem ou fonte que termina de carregar acima do destino.
 * Com `gesto`, o evento da pessoa é disparado na mesma hora, antes de qualquer correção ter chance de rodar.
 */
const injetarDesvio = (page: Page, altura: number, gesto?: string) =>
  page.evaluate(
    ({ px, g }) => {
      const d = document.createElement('div');
      d.id = '__desvio';
      d.style.height = `${px}px`;
      document.querySelector('main')!.prepend(d);
      if (g) window.dispatchEvent(new Event(g, { bubbles: true }));
    },
    { px: altura, g: gesto },
  );

/**
 * Rolagem instantânea e sem "ancoragem" do navegador. Sem isso o resultado depende do motor: o Safari cancela a rolagem
 * suave quando o conteúdo acima muda de altura e o Chrome não; e navegadores com ancoragem escondem o desvio injetado.
 */
const semAnimacaoNemAncoragem = (page: Page) => page.addStyleTag({ content: 'html { scroll-behavior: auto !important; } * { overflow-anchor: none !important; }' });

test.describe('Rolagem até as seções', () => {
  test('a posição final é conferida: se algo acima do destino muda de altura no meio da rolagem, ela é corrigida', async ({ page }) => {
    const site = new Site(page);
    for (const desvio of [80, 200]) {
      await site.abrir();
      await site.rolarPara('fim');
      await linkDoRodape(page, 'Especialidades').click();
      await page.waitForTimeout(400); // a rolagem suave está em andamento
      await injetarDesvio(page, desvio);
      await expect.poll(async () => Math.abs(await site.distanciaDoCabecalho('especialidades')), { message: `desvio de ${desvio}px corrigido`, timeout: 8000 }).toBeLessThanOrEqual(2);
    }
  });

  // A conferência do destino começa quando a página chega e espera 700 ms parada antes de olhar. O desvio (e o gesto)
  // entram nessa janela, logo depois da chegada.
  async function chegarEInjetar(page: Page, gesto?: string) {
    const site = new Site(page);
    await site.abrir();
    await semAnimacaoNemAncoragem(page);
    await site.rolarPara('fim');
    await linkDoRodape(page, 'Especialidades').click();
    await expect.poll(async () => Math.abs(await site.distanciaDoCabecalho('especialidades')), { timeout: 5000, intervals: [30] }).toBeLessThanOrEqual(2);
    await injetarDesvio(page, 80, gesto);
    return site;
  }

  test('controle: sem gesto, o mesmo desvio é corrigido (prova que o teste de cancelamento não é vazio)', async ({ page }) => {
    const site = await chegarEInjetar(page);
    await expect.poll(async () => Math.abs(await site.distanciaDoCabecalho('especialidades')), { message: 'desvio de 80px corrigido', timeout: 5000 }).toBeLessThanOrEqual(2);
  });

  for (const gesto of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    test(`um gesto da pessoa (${gesto}) cancela a correção, sem puxar a página de volta`, async ({ page }) => {
      const site = await chegarEInjetar(page, gesto);
      await page.waitForTimeout(2500); // de sobra: a correção aconteceria em 700 ms
      expect(await site.distanciaDoCabecalho('especialidades'), 'o desvio fica como está: a pessoa assumiu o controle').toBe(80);
    });
  }

  test('link com âncora aberto quando a página ainda é curta demais (fonte ou imagem lenta): o destino é acertado quando ela cresce', async ({ page }) => {
    // Quem abre um link compartilhado (".../#localizacao") numa rede lenta recebe a página aos poucos. Enquanto falta
    // conteúdo, o navegador não consegue levar a seção até o cabeçalho (a página acaba antes). Aqui o cenário é montado
    // com uma janela alta: a seção não sobe até o cabeçalho; depois a página ganha altura, como quando as imagens chegam.
    // O site precisa terminar o serviço sozinho, sem a pessoa tocar em nada.
    const site = new Site(page);
    await site.abrir();
    const restante = await page.evaluate(() => document.documentElement.scrollHeight - (document.getElementById('localizacao')!.getBoundingClientRect().top + scrollY));
    await page.setViewportSize({ width: page.viewportSize()!.width, height: Math.ceil(restante) + 300 });
    await page.goto('about:blank');
    await page.goto('#localizacao');
    await expect(page.locator('app-root h1').first()).toBeVisible();
    await page.waitForTimeout(2500);
    expect(await site.distanciaDoCabecalho('localizacao'), 'cenário montado: a página ainda é curta demais para encaixar a seção').toBeGreaterThan(2);

    await page.evaluate(() => {
      const mais = document.createElement('div');
      mais.style.height = '1600px';
      document.querySelector('main')!.append(mais);
    });
    await site.aguardarEncaixe('localizacao');
  });

  test('sem desvios, o destino fica exatamente sob o cabeçalho e nada é "corrigido" à toa', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.rolarPara('fim');
    await linkDoRodape(page, 'Localização').click();
    await site.aguardarEncaixe('localizacao');
    const antes = await page.evaluate(() => scrollY);
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => scrollY), 'a página não se mexe depois de parar').toBe(antes);
    expect(Math.abs(await site.distanciaDoCabecalho('localizacao'))).toBeLessThanOrEqual(2);
  });

  test('clicar de novo no mesmo link, depois de rolar para longe, volta a rolar até a seção', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.irPara('Estrutura');
    await site.aguardarEncaixe('estrutura');
    await site.rolarPara(0);
    await site.irPara('Estrutura');
    await site.aguardarEncaixe('estrutura');
  });

  test.describe('com movimento reduzido', () => {
    test.use({ reducedMotion: 'reduce' });
    test('vai direto ao destino, sem animação, e encaixa na hora', async ({ page }) => {
      const site = new Site(page);
      await site.abrir();
      await site.rolarPara('fim');
      await linkDoRodape(page, 'A Clínica').click();
      await expect.poll(async () => Math.abs(await site.distanciaDoCabecalho('clinica')), { timeout: 1500 }).toBeLessThanOrEqual(2);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
    });
  });
});
