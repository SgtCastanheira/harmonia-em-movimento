import { expect, test, type Page } from '@playwright/test';
import { Site } from '../apoio/site';

/** O contorno de foco do site tem 3 px. Lê o do elemento que está com foco agora. */
const contornoDoFocoAtual = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement;
    const c = getComputedStyle(e);
    return { nome: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), estilo: c.outlineStyle, largura: parseFloat(c.outlineWidth) };
  });

test.describe('Uso só com o teclado', () => {
  test('o link "Pular para o conteúdo" é o primeiro Tab e leva o foco ao conteúdo principal', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await page.keyboard.press('Tab');
    const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(pular, 'primeiro item da ordem de Tab').toBeFocused();
    await expect(pular, 'visível quando recebe o foco').toBeInViewport();
    await page.keyboard.press('Enter');
    await site.aguardarRolagemParar();
    await page.keyboard.press('Tab');
    const dentro = await page.evaluate(() => document.querySelector('main')!.contains(document.activeElement));
    expect(dentro, 'depois de pular, o próximo Tab deve cair dentro do conteúdo e não voltar ao cabeçalho').toBe(true);
  });

  for (const rota of ['', 'planos-pilates']) {
    test(`"${rota || 'início'}": todo item alcançado por Tab mostra um indicador de foco visível e o Tab não prende`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir(rota);
      const semIndicador: string[] = [];
      const contrasteBaixo: string[] = [];
      const semContorno: string[] = [];
      let paradas = 0;
      let terminou = false;
      for (let i = 0; i < 250 && !terminou; i++) {
        await page.keyboard.press('Tab');
        // O item anterior já perdeu o foco de forma natural: compara como ele estava com foco e como ficou sem.
        const r = await page.evaluate(() => {
          const w = window as unknown as { __anterior?: { el: HTMLElement; assinatura: string; nome: string; ignorar: boolean } };
          const assinatura = (e: HTMLElement) => {
            const partes: string[] = [];
            for (const pseudo of [null, '::before', '::after'] as const) {
              const c = getComputedStyle(e, pseudo);
              partes.push(c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.backgroundColor, c.borderTopColor, c.borderTopWidth, c.color, c.textDecorationLine, c.display, c.opacity, c.transform, c.top);
            }
            return partes.join('|');
          };
          const nome = (e: HTMLElement) =>
            `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;

          // Contraste (WCAG 1.4.11): o contorno é desenhado fora da borda do elemento, então vale contra o fundo do pai.
          const analisar = (c: string) => {
            const m = c.match(/rgba?\(([^)]+)\)/);
            if (!m) return null;
            const [r, g, b, a = 1] = m[1]!.split(',').map(Number) as [number, number, number, number?];
            return { r, g, b, a };
          };
          const luz = ({ r, g, b }: { r: number; g: number; b: number }) => {
            const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
          };
          const contrasteDoContorno = (e: HTMLElement): number | null => {
            const est = getComputedStyle(e);
            if (est.outlineStyle === 'none' || parseFloat(est.outlineWidth) === 0) return null; // o indicador não é contorno
            const anel = analisar(est.outlineColor);
            if (!anel) return null;
            const camadas: { r: number; g: number; b: number; a: number }[] = [];
            for (let p = e.parentElement; p; p = p.parentElement) {
              const ps = getComputedStyle(p);
              if (ps.backgroundImage !== 'none') return null; // fundo com imagem ou degradê: não dá para medir
              const c = analisar(ps.backgroundColor);
              if (c && c.a > 0) camadas.push(c);
              if (c && c.a >= 0.99) break;
            }
            let fundo = { r: 255, g: 255, b: 255 };
            for (const c of camadas.reverse()) fundo = { r: c.r * c.a + fundo.r * (1 - c.a), g: c.g * c.a + fundo.g * (1 - c.a), b: c.b * c.a + fundo.b * (1 - c.a) };
            const [claro, escuro] = [luz(anel), luz(fundo)].sort((x, y) => y - x) as [number, number];
            return (claro + 0.05) / (escuro + 0.05);
          };

          let sem: string | null = null;
          const ant = w.__anterior;
          if (ant) {
            const r = ant.el.getBoundingClientRect();
            if (!ant.ignorar && ant.el.isConnected && r.width > 0 && r.height > 0 && ant.assinatura === assinatura(ant.el)) sem = ant.nome;
          }
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body || el === document.documentElement || el.dataset['tabVisto']) return { fim: true as const, sem, contraste: null as string | null, semContorno: null as string | null };
          el.dataset['tabVisto'] = '1';
          // Um <iframe> (o mapa do Google) mostra o foco com o desenho do próprio conteúdo embutido, que a página não controla.
          w.__anterior = { el, assinatura: assinatura(el), nome: nome(el), ignorar: el.tagName === 'IFRAME' };
          const razao = contrasteDoContorno(el);
          // O padrão do site é um contorno de 3 px. Só a mudança de cor ou uma sombra fraca não bastam: o Material, por exemplo,
          // zera o contorno dos botões e dos títulos do FAQ, e o foco ficava quase invisível.
          const est = getComputedStyle(el);
          const faltaContorno = el.tagName !== 'IFRAME' && (est.outlineStyle === 'none' || parseFloat(est.outlineWidth) < 2);
          return {
            fim: false as const,
            sem,
            contraste: razao !== null && razao < 3 ? `${nome(el)} contraste ${razao.toFixed(2)}:1` : null,
            semContorno: faltaContorno ? `${nome(el)} (${est.outlineStyle} ${est.outlineWidth})` : null,
          };
        });
        if (r.sem) semIndicador.push(r.sem);
        if (r.contraste) contrasteBaixo.push(r.contraste);
        if (r.semContorno) semContorno.push(r.semContorno);
        if (r.fim) terminou = true;
        else paradas++;
      }
      expect(terminou, 'a navegação por Tab deve terminar (sem armadilha de foco)').toBe(true);
      expect(paradas, 'quantidade de itens alcançados por Tab').toBeGreaterThan(15);
      expect.soft(semIndicador, 'itens focáveis sem indicador de foco visível').toEqual([]);
      expect.soft(semContorno, 'itens focáveis sem o contorno de foco de 3 px do site').toEqual([]);
      expect.soft(contrasteBaixo, 'contornos de foco com menos de 3:1 de contraste (WCAG 1.4.11)').toEqual([]);
    });
  }

  test('o diálogo de avisos prende o foco, fecha com Esc e devolve o foco ao sino', async ({ page }) => {
    await new Site(page).abrir();
    const sino = page.getByRole('button', { name: /avisos e promo/i });
    await sino.focus();
    await page.keyboard.press('Enter');
    const dialogo = page.locator('.mat-mdc-dialog-panel');
    await expect(dialogo).toBeVisible();
    // O Material leva o foco para dentro do diálogo logo depois de abrir (cerca de 150 ms).
    await expect.poll(() => dialogo.evaluate(el => el.contains(document.activeElement)), { message: 'o foco entra no diálogo ao abrir' }).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await dialogo.evaluate(el => el.contains(document.activeElement)), `Tab nº ${i + 1} deve ficar dentro do diálogo`).toBe(true);
      const c = await contornoDoFocoAtual(page);
      expect.soft(c.estilo !== 'none' && c.largura >= 2, `"${c.nome}" no diálogo precisa mostrar o contorno de foco (está ${c.estilo} ${c.largura}px)`).toBe(true);
    }
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await dialogo.evaluate(el => el.contains(document.activeElement)), `Shift+Tab nº ${i + 1} deve ficar dentro do diálogo`).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialogo).toHaveCount(0);
    await expect(sino, 'o foco volta para quem abriu o diálogo').toBeFocused();
  });

  test('o menu em botão abre, navega por setas e fecha com Esc devolvendo o foco', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    test.skip(!(await site.menuDoCelularVisivel()), 'a partir de 1300 px a barra de navegação substitui o menu em botão');
    const botao = page.getByRole('button', { name: 'Abrir menu' });
    await botao.focus();
    await page.keyboard.press('Enter');
    const itens = page.getByRole('menuitem');
    await expect(itens.first()).toBeVisible();
    await expect(itens.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(itens.nth(1)).toBeFocused();
    const total = await itens.count();
    for (let i = 0; i < total; i++) {
      await itens.nth(i).focus();
      const c = await contornoDoFocoAtual(page);
      expect.soft(c.estilo !== 'none' && c.largura >= 2, `item de menu "${c.nome}" precisa mostrar o contorno de foco (está ${c.estilo} ${c.largura}px)`).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(itens).toHaveCount(0);
    await expect(botao).toBeFocused();
  });

  test('as perguntas frequentes abrem com Enter e fecham com Espaço', async ({ page }) => {
    await new Site(page).abrir();
    const pergunta = page.locator('mat-expansion-panel-header').first();
    await pergunta.focus();
    const c = await contornoDoFocoAtual(page);
    expect.soft(c.estilo !== 'none' && c.largura >= 2, `título do FAQ precisa mostrar o contorno de foco (está ${c.estilo} ${c.largura}px)`).toBe(true);
    await page.keyboard.press('Enter');
    await expect(pergunta).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(pergunta).toHaveAttribute('aria-expanded', 'false');
  });

  test('o cartão de especialidade vira ao receber foco do teclado e desvira ao sair', async ({ page }) => {
    await new Site(page).abrir();
    const primeiro = page.locator('#esp-fisioterapia');
    const segundo = page.locator('#esp-pilates');
    await primeiro.scrollIntoViewIfNeeded();
    await page.keyboard.press('Tab'); // sinaliza uso do teclado: só assim o foco conta como ":focus-visible"
    await primeiro.locator('.front').focus();
    await expect(primeiro).toHaveClass(/flipped/);
    await expect(primeiro.locator('a.wa-cta'), 'o botão do verso fica à mostra').toBeVisible();
    await segundo.locator('.front').focus();
    await expect(primeiro).not.toHaveClass(/flipped/);
    await expect(segundo).toHaveClass(/flipped/);
  });
});
