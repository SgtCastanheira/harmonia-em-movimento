import { expect, test, type Page } from '@playwright/test';
import { Site } from '../apoio/site';

const LARGURAS = [320, 360, 390, 412, 600, 768, 820, 1024, 1280, 1366, 1440, 1920];
const LARGURAS_COM_CAPTURA = [320, 768, 1440];
const ROTAS = [
  { nome: 'início', caminho: '' },
  { nome: 'planos', caminho: 'planos-pilates' },
];

/** Controles com área de toque menor que o mínimo da WCAG 2.2 (24×24 px). Links dentro de frase ficam de fora. */
async function alvosPequenos(page: Page, minimo: number): Promise<string[]> {
  return page.evaluate(min => {
    const achados: string[] = [];
    const seletor = 'a[href], button, [role="tab"], [role="menuitem"], [role="button"], input:not([type=hidden]), select, textarea, mat-expansion-panel-header';
    for (const el of document.querySelectorAll<HTMLElement>(seletor)) {
      const estilo = getComputedStyle(el);
      if (estilo.display === 'none' || estilo.visibility === 'hidden' || el.hasAttribute('disabled')) continue;
      if (el.getAttribute('aria-hidden') === 'true' && el.getAttribute('tabindex') === '-1') continue; // cópia decorativa
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const dentroDeFrase = el.tagName === 'A' && estilo.display === 'inline' && !!el.parentElement && (el.parentElement.textContent ?? '').trim().length > (el.textContent ?? '').trim().length + 8;
      if (dentroDeFrase) continue;
      if (Math.min(r.width, r.height) < min) {
        const nome = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
        achados.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''} "${nome}" ${Math.round(r.width)}×${Math.round(r.height)}`);
      }
    }
    return [...new Set(achados)];
  }, minimo);
}

/** Textos visíveis em corpo menor que 11 px, que ninguém consegue ler. */
async function textosMiudos(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const achados: string[] = [];
    const percorredor = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = percorredor.nextNode(); n; n = percorredor.nextNode()) {
      const texto = n.textContent?.trim();
      const pai = n.parentElement;
      if (!texto || !pai || pai.closest('mat-icon, .material-icons, script, style, noscript, .phone')) continue; // .phone: maquete decorativa do Instagram
      if (pai.getClientRects().length === 0 || getComputedStyle(pai).visibility === 'hidden') continue;
      const tamanho = parseFloat(getComputedStyle(pai).fontSize);
      if (tamanho < 11) achados.push(`${tamanho}px "${texto.slice(0, 30)}"`);
    }
    return [...new Set(achados)];
  });
}

/** Imagens visíveis que não carregaram ou que aparecem esticadas (proporção diferente da original). */
async function imagensComProblema(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const achados: string[] = [];
    for (const img of document.images) {
      if (img.getClientRects().length === 0) continue;
      const r = img.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const nome = img.getAttribute('src') ?? '(sem src)';
      if (!img.complete || img.naturalWidth === 0) {
        achados.push(`${nome}: não carregou`);
        continue;
      }
      if (getComputedStyle(img).objectFit === 'fill') {
        const original = img.naturalWidth / img.naturalHeight;
        const mostrada = r.width / r.height;
        if (Math.abs(original - mostrada) / original > 0.05) achados.push(`${nome}: esticada (${original.toFixed(2)} → ${mostrada.toFixed(2)})`);
      }
    }
    return achados;
  });
}

test.describe('Layout em várias larguras de janela', () => {
  test.skip(({ isMobile }) => isMobile, 'a varredura de larguras usa a janela do computador; o celular tem o bloco "Aparelho real"');

  for (const rota of ROTAS) {
    for (const largura of LARGURAS) {
      test(`${rota.nome} em ${largura}px`, async ({ page }) => {
        await page.setViewportSize({ width: largura, height: largura < 600 ? 800 : 900 });
        const site = new Site(page);
        await site.abrir(rota.caminho);
        await site.rolarAteOFim();
        const { cliente, rolagem } = await page.evaluate(() => ({ cliente: document.documentElement.clientWidth, rolagem: document.documentElement.scrollWidth }));

        if (LARGURAS_COM_CAPTURA.includes(largura)) {
          await page.screenshot({ path: `relatorios/capturas/${rota.nome}-${largura}.png`, fullPage: true });
        }

        expect.soft(rolagem, 'a página não deve rolar para o lado').toBeLessThanOrEqual(cliente + 1);
        expect.soft(await site.elementosQueEstouram(), 'elementos que passam da borda da tela').toEqual([]);
        expect.soft(await imagensComProblema(page), 'imagens quebradas ou esticadas').toEqual([]);
        expect.soft(await textosMiudos(page), 'textos menores que 11 px').toEqual([]);
        expect.soft(await alvosPequenos(page, 24), 'controles menores que 24×24 px (WCAG 2.5.8)').toEqual([]);
        expect.soft(site.erros, 'erros de JavaScript na página').toEqual([]);

        if (largura <= 600) {
          const abaixoDe44 = await alvosPequenos(page, 44);
          if (abaixoDe44.length) {
            test.info().annotations.push({ type: 'recomendação', description: `controles abaixo de 44 px em ${largura}px: ${abaixoDe44.join('; ')}` });
          }
        }
      });
    }
  }

  test('o cabeçalho fixo não cobre o início das seções ao navegar por âncora (início e planos)', async ({ page }) => {
    for (const largura of [360, 768, 1440]) {
      await page.setViewportSize({ width: largura, height: 800 });
      const site = new Site(page);
      await site.abrir();
      await site.irPara('Localização');
      await site.aguardarEncaixe('localizacao', 2, `seção encaixada sob o cabeçalho em ${largura}px`);
    }
  });
});

test.describe('Aparelho real (celular e tablet)', () => {
  test.skip(({ isMobile }) => !isMobile, 'bloco só para os projetos de celular');

  for (const rota of ROTAS) {
    test(`${rota.nome}: sem rolagem lateral, em pé e deitado`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir(rota.caminho);
      await site.rolarAteOFim();
      const tamanho = page.viewportSize()!;
      for (const [rotulo, w, h] of [
        ['em pé', tamanho.width, tamanho.height],
        ['deitado', tamanho.height, tamanho.width],
      ] as const) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(300);
        const { cliente, rolagem } = await page.evaluate(() => ({ cliente: document.documentElement.clientWidth, rolagem: document.documentElement.scrollWidth }));
        expect.soft(rolagem, `rolagem lateral ${rotulo} (${w}×${h})`).toBeLessThanOrEqual(cliente + 1);
        expect.soft(await site.elementosQueEstouram(), `elementos fora da tela ${rotulo}`).toEqual([]);
      }
    });

    test(`${rota.nome}: imagens inteiras, textos legíveis e controles com tamanho de toque`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir(rota.caminho);
      await site.rolarAteOFim();
      expect.soft(await imagensComProblema(page), 'imagens quebradas ou esticadas').toEqual([]);
      expect.soft(await textosMiudos(page), 'textos menores que 11 px').toEqual([]);
      expect.soft(await alvosPequenos(page, 24), 'controles menores que 24×24 px').toEqual([]);
      const abaixoDe44 = await alvosPequenos(page, 44);
      if (abaixoDe44.length) test.info().annotations.push({ type: 'recomendação', description: `controles abaixo de 44 px: ${abaixoDe44.join('; ')}` });
    });
  }

  test('o botão "Voltar" do verso dos cartões tem área de toque de pelo menos 44 px', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    const cartao = page.locator('#esp-fisioterapia');
    await cartao.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
    await cartao.locator('.front').tap({ force: true });
    await expect(cartao).toHaveClass(/flipped/);
    await Site.aguardarAnimacoes(cartao);
    const caixa = await cartao.locator('.flip-back').boundingBox();
    expect(caixa, 'o botão aparece em telas de toque').not.toBeNull();
    expect(caixa!.height, 'altura do botão "Voltar"').toBeGreaterThanOrEqual(44);
    expect(caixa!.width, 'largura do botão "Voltar"').toBeGreaterThanOrEqual(44);
  });
});
