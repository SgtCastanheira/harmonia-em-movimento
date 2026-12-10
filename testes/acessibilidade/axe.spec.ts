import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { Site } from '../apoio/site';

// Varredura automática (axe-core) com as regras WCAG 2.0/2.1/2.2 nível A e AA mais as boas práticas.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

// Sem animações: o contraste é medido no estado final, não no meio de uma transição.
test.use({ reducedMotion: 'reduce' });

/** Devolve as violações em texto legível (regra, impacto e os primeiros elementos afetados). */
async function violacoes(page: Page, escopo?: string): Promise<string[]> {
  let axe = new AxeBuilder({ page }).withTags(TAGS);
  if (escopo) axe = axe.include(escopo);
  const { violations } = await axe.analyze();
  return violations.map(v => {
    const nos = v.nodes.slice(0, 4).map(n => `      ${n.target.join(' ')}`).join('\n');
    return `[${v.impact}] ${v.id}: ${v.help}\n${nos}${v.nodes.length > 4 ? `\n      … e mais ${v.nodes.length - 4}` : ''}`;
  });
}

const sinoDeAvisos = (page: Page) => page.getByRole('button', { name: /avisos e promo/i });

test.describe('Acessibilidade automática (axe-core)', () => {
  test('página inicial', async ({ page }) => {
    await new Site(page).abrir();
    expect(await violacoes(page), 'violações na página inicial').toEqual([]);
  });

  test('página de planos', async ({ page }) => {
    await new Site(page).abrir('planos-pilates');
    expect(await violacoes(page), 'violações na página de planos').toEqual([]);
  });

  test('assistente de plano, em todas as etapas', async ({ page }) => {
    await new Site(page).abrir('planos-pilates');
    await page.getByRole('tab', { name: /Monte o Seu/ }).click();
    const etapa = page.locator('.pw-step h3');
    const achados: string[] = [];
    for (let i = 0; i < 5; i++) {
      const titulo = (await etapa.textContent())!.trim();
      achados.push(...(await violacoes(page, '.pw')).map(v => `(etapa "${titulo}") ${v}`));
      if (titulo === 'Seu Plano Está Pronto') break;
      await page.locator('.pw-mod, .pw-opt').first().click();
      await expect(etapa).not.toHaveText(titulo);
    }
    expect(achados, 'violações no assistente').toEqual([]);
  });

  test('menu em botão aberto', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    test.skip(!(await site.menuDoCelularVisivel()), 'abaixo de 1300 px o menu vira botão; acima, a barra de navegação fica sempre à mostra');
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await expect(page.getByRole('menuitem').first()).toBeVisible();
    expect(await violacoes(page, '.cdk-overlay-container'), 'violações no menu').toEqual([]);
  });

  test('diálogo de avisos', async ({ page }) => {
    await new Site(page).abrir();
    await sinoDeAvisos(page).click();
    await expect(page.locator('.mat-mdc-dialog-panel')).toBeVisible();
    expect(await violacoes(page, '.cdk-overlay-container'), 'violações no diálogo de avisos').toEqual([]);
  });

  test('guia de instalação do app', async ({ page }) => {
    const site = new Site(page);
    await page.addInitScript(() => addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation(), true));
    await site.abrir();
    const botao = page.getByRole('button', { name: 'Adicionar ao Celular' }).first();
    if (await site.menuDoCelularVisivel()) {
      await page.getByRole('button', { name: 'Abrir menu' }).click();
      await page.getByRole('menuitem', { name: /Adicionar ao Celular/ }).click();
    } else {
      await botao.click();
    }
    await expect(page.locator('.mat-mdc-dialog-panel')).toBeVisible();
    expect(await violacoes(page, '.cdk-overlay-container'), 'violações no guia de instalação').toEqual([]);
  });

  test('foto ampliada da galeria', async ({ page }) => {
    await new Site(page).abrir();
    await page.locator('#estrutura .tile').first().click();
    await expect(page.locator('.mat-mdc-dialog-panel img')).toBeVisible();
    expect(await violacoes(page, '.cdk-overlay-container'), 'violações na foto ampliada').toEqual([]);
  });

  test('guia de objetivos com um item aberto', async ({ page }) => {
    await new Site(page).abrir();
    await page.locator('.goal').first().click();
    await expect(page.locator('.result')).toBeVisible();
    expect(await violacoes(page, '#guia'), 'violações no guia de objetivos').toEqual([]);
  });

  test('cartão de especialidade virado', async ({ page }) => {
    await new Site(page).abrir();
    const card = page.locator('#esp-fisioterapia');
    await card.scrollIntoViewIfNeeded();
    await page.keyboard.press('Tab'); // sinaliza uso do teclado: só assim o foco conta como ":focus-visible"
    await card.locator('.front').focus();
    await expect(card).toHaveClass(/flipped/);
    expect(await violacoes(page, '#especialidades'), 'violações nos cartões de especialidade').toEqual([]);
  });

  test('perguntas frequentes com uma resposta aberta', async ({ page }) => {
    await new Site(page).abrir();
    await page.locator('mat-expansion-panel-header').first().click();
    expect(await violacoes(page, '#duvidas'), 'violações nas perguntas frequentes').toEqual([]);
  });
});
