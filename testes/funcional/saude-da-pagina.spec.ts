import { expect, test } from '@playwright/test';
import { Site } from '../apoio/site';

// Saúde da página: o que um visitante não vê, mas denuncia defeito. Erros de console, exceções e arquivos do próprio
// site que não carregam (imagem, fonte, script). Rode também contra o `ng serve`: avisos do Angular em modo de
// desenvolvimento (NG0100 e parecidos) só aparecem lá.
const ROTAS = ['', 'planos-pilates'];

test.describe('Saúde da página', () => {
  for (const rota of ROTAS) {
    test(`"${rota || 'início'}": sem erro ou aviso no console, sem exceção e sem arquivo do site faltando`, async ({ page, baseURL }) => {
      const origem = new URL(baseURL!).origin;
      const mensagens: string[] = [];
      const falhas: string[] = [];
      page.on('console', m => {
        if (m.type() !== 'error' && m.type() !== 'warning') return;
        const onde = m.location().url;
        if (onde && !onde.startsWith(origem)) return; // o mapa do Google e outros terceiros têm o próprio console
        mensagens.push(`${m.type()}: ${m.text().slice(0, 200)}`);
      });
      page.on('response', r => {
        if (r.url().startsWith(origem) && r.status() >= 400) falhas.push(`${r.status()} ${r.url().replace(origem, '')}`);
      });
      page.on('requestfailed', r => {
        if (r.url().startsWith(origem)) falhas.push(`${r.failure()?.errorText ?? 'falhou'} ${r.url().replace(origem, '')}`);
      });

      const site = new Site(page);
      await site.abrir(rota);
      await site.rolarAteOFim(); // carrega as imagens preguiçosas e o mapa
      // Abre e fecha uma janela: carrega o código e os estilos que só chegam sob demanda.
      await page.getByRole('button', { name: /avisos e promo/i }).click();
      await expect(page.locator('.mat-mdc-dialog-panel')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('.mat-mdc-dialog-panel')).toHaveCount(0);
      await page.waitForTimeout(500);

      expect(site.erros, 'exceções de JavaScript').toEqual([]);
      expect(mensagens, 'erros e avisos no console do navegador').toEqual([]);
      expect(falhas, 'arquivos do próprio site que falharam ou não existem').toEqual([]);
    });
  }
});
