import { expect, test } from '@playwright/test';
import { Site } from '../apoio/site';

const ROTAS = ['', 'planos-pilates'];

test.describe('Ampliação e espaçamento de texto', () => {
  for (const rota of ROTAS) {
    test(`"${rota || 'início'}" cabe em 320 px (zoom de 400%) sem conteúdo cortado nem rolagem horizontal`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      const site = new Site(page);
      await site.abrir(rota);
      await site.rolarAteOFim();
      const { cliente, rolagem } = await page.evaluate(() => ({ cliente: document.documentElement.clientWidth, rolagem: document.documentElement.scrollWidth }));
      expect(rolagem, 'largura do conteúdo').toBeLessThanOrEqual(cliente + 1);
      expect(await site.elementosQueEstouram(), 'elementos que passam da borda da tela').toEqual([]);
    });

    test(`"${rota || 'início'}" aguenta o espaçamento de texto ampliado (WCAG 1.4.12) sem cortar texto`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir(rota);
      await page.addStyleTag({
        content: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}',
      });
      await site.rolarAteOFim();
      const cortados = await site.textoCortado();
      expect(cortados, 'elementos com texto cortado').toEqual([]);
    });
  }
});
