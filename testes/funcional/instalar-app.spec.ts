import { expect, test, type Page } from '@playwright/test';
import { Site } from '../apoio/site';

const UA_IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const UA_IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1';
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

/** O Chrome pode disparar "beforeinstallprompt" já no carregamento; estes testes querem o caminho do guia. */
const SEM_EVENTO_DO_NAVEGADOR = () => addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation(), true);

const botaoDoRodape = (page: Page) => page.locator('footer').getByRole('button', { name: 'Adicionar ao Celular' });

test.describe('Instalação: sem o evento do navegador (abre o passo a passo)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(SEM_EVENTO_DO_NAVEGADOR);
  });

  test('o botão do rodapé abre o guia com três passos e "Entendi" fecha', async ({ page }) => {
    await new Site(page).abrir();
    await botaoDoRodape(page).scrollIntoViewIfNeeded();
    await botaoDoRodape(page).click();
    const guia = page.getByRole('dialog', { name: 'Adicione o Site ao Seu Celular' });
    await expect(guia).toBeVisible();
    await expect(guia.locator('ol li')).toHaveCount(3);
    await guia.getByRole('button', { name: 'Entendi' }).click();
    await expect(guia).toHaveCount(0);
  });

  test('o item do menu em botão também abre o guia', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    test.skip(!(await site.menuDoCelularVisivel()), 'a partir de 1300 px o menu em botão não aparece');
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await page.getByRole('menuitem', { name: /Adicionar ao Celular/ }).click();
    await expect(page.getByRole('dialog', { name: 'Adicione o Site ao Seu Celular' })).toBeVisible();
  });

  test.describe('iPhone com Safari', () => {
    test.use({ userAgent: UA_IPHONE_SAFARI });
    test('mostra os passos do Safari e não mostra o aviso de trocar de navegador', async ({ page }) => {
      await new Site(page).abrir();
      await botaoDoRodape(page).click();
      const guia = page.getByRole('dialog');
      await expect(guia.getByText('Toque em Compartilhar')).toBeVisible();
      await expect(guia.getByText(/Adicionar à Tela de Início/)).toBeVisible();
      await expect(guia.getByText(/abra este endereço no Safari/)).toHaveCount(0);
    });
  });

  test.describe('iPhone com Chrome', () => {
    test.use({ userAgent: UA_IPHONE_CHROME });
    test('avisa que é preciso abrir no Safari', async ({ page }) => {
      await new Site(page).abrir();
      await botaoDoRodape(page).click();
      await expect(page.getByRole('dialog').getByText(/abra este endereço no/)).toBeVisible();
    });
  });

  test.describe('Android', () => {
    test.use({ userAgent: UA_ANDROID });
    test('mostra os passos do menu do navegador', async ({ page }) => {
      await new Site(page).abrir();
      await botaoDoRodape(page).click();
      const guia = page.getByRole('dialog');
      await expect(guia.getByText('Toque no menu do navegador')).toBeVisible();
      await expect(guia.getByText(/Instalar aplicativo/)).toBeVisible();
    });
  });
});

test.describe('Instalação: com o evento do navegador', () => {
  test('o botão chama a janela nativa de instalação, uma vez, e não abre o guia', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __chamadasDoPrompt: number };
      w.__chamadasDoPrompt = 0;
      addEventListener('load', () =>
        setTimeout(() => {
          const evento = new Event('beforeinstallprompt', { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
          evento.prompt = () => {
            w.__chamadasDoPrompt++;
            return Promise.resolve();
          };
          evento.userChoice = Promise.resolve({ outcome: 'dismissed' });
          dispatchEvent(evento);
        }, 300),
      );
    });
    await new Site(page).abrir();
    await page.waitForTimeout(600);
    await botaoDoRodape(page).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __chamadasDoPrompt: number }).__chamadasDoPrompt)).toBe(1);
    await expect(page.locator('.mat-mdc-dialog-panel'), 'com o evento do navegador o guia não abre').toHaveCount(0);

    // O evento só vale uma vez: no segundo toque, sem evento novo, o guia passa a abrir.
    await botaoDoRodape(page).click();
    await expect(page.getByRole('dialog', { name: 'Adicione o Site ao Seu Celular' })).toBeVisible();
  });
});

test.describe('Instalação: já instalado', () => {
  test('quando o site roda como aplicativo, os convites para instalar somem', async ({ page }) => {
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (consulta: string) => (consulta.includes('display-mode: standalone') ? original('(min-width: 0px)') : original(consulta));
    });
    const site = new Site(page);
    await site.abrir();
    await expect(page.getByRole('button', { name: 'Adicionar ao Celular' })).toHaveCount(0);
    if (await site.menuDoCelularVisivel()) {
      await page.getByRole('button', { name: 'Abrir menu' }).click();
      await expect(page.getByRole('menuitem', { name: /Adicionar ao Celular/ })).toHaveCount(0);
    }
  });
});
