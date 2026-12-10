import { expect, test } from '@playwright/test';
import { CHAVE_DE_AVISOS, TELEFONE_DA_CLINICA } from '../apoio/alvos';
import { Site } from '../apoio/site';

const GALERIA = [
  'Fachada e entrada',
  'Atendimento nos aparelhos',
  'Recepção',
  'Consultório multidisciplinar',
  'Estúdio de Pilates',
  'Pilates completo',
  'Cantinho do café',
  'Fisioterapia e terapias manuais',
  'Massoterapia',
];

const PERGUNTAS = [
  'Como Faço para Agendar?',
  'Preciso Saber Qual Especialidade Procurar?',
  'O Pilates É Apenas para Idosos?',
  'Quais Convênios e Parcerias São Aceitos?',
  'Posso Repor uma Aula de Pilates?',
  'E Se Eu Precisar Me Afastar por Motivo de Saúde?',
];

test.describe('Avisos e promoções (sininho)', () => {
  // Os avisos têm data de validade; fixar o relógio mantém o teste igual em qualquer dia.
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-15T12:00:00-04:00'));
  });

  test('o selo conta o aviso novo, o diálogo mostra o aviso completo e o botão chama o WhatsApp', async ({ page }) => {
    await new Site(page).abrir();
    const sino = page.getByRole('button', { name: 'Avisos e promoções: 1 novo(s)' });
    await expect(sino.locator('.bell-badge')).toHaveText('1');
    await sino.click();

    const dialogo = page.getByRole('dialog', { name: 'Avisos e Promoções' });
    await expect(dialogo).toBeVisible();
    await expect(dialogo.getByRole('heading', { name: 'Comunicado de Recesso' })).toBeVisible();
    await expect(dialogo.getByText('Aviso', { exact: true })).toBeVisible();
    const imagem = dialogo.getByRole('img', { name: /recesso/i });
    await expect(imagem).toBeVisible();
    expect(await imagem.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), 'a imagem do aviso carregou').toBe(true);

    const wa = Site.whatsapp((await dialogo.getByRole('link', { name: 'Falar com a Equipe' }).getAttribute('href'))!);
    expect(wa.telefone).toBe(TELEFONE_DA_CLINICA);
    expect(wa.texto).toContain('comunicado de recesso');
  });

  test('depois de aberto, o aviso fica marcado como lido, inclusive ao recarregar', async ({ page }) => {
    await new Site(page).abrir();
    await page.getByRole('button', { name: /Avisos e promoções/ }).click();
    await page.getByRole('button', { name: 'Fechar' }).click();
    await expect(page.locator('.mat-mdc-dialog-panel')).toHaveCount(0);
    expect(await page.evaluate(k => localStorage.getItem(k), CHAVE_DE_AVISOS)).toBe('["recesso-2026"]');
    await expect(page.getByRole('button', { name: 'Avisos e promoções' }), 'sem "novo(s)" no nome').toBeVisible();
    await expect(page.locator('.bell-badge')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Avisos e promoções', exact: true })).toBeVisible();
    await expect(page.locator('.bell-badge')).toHaveCount(0);
  });

  test('o diálogo fecha com o botão, com Esc e clicando fora', async ({ page }) => {
    await new Site(page).abrir();
    const sino = page.getByRole('button', { name: /Avisos e promoções/ });
    const dialogo = page.locator('.mat-mdc-dialog-panel');
    await sino.click();
    await page.getByRole('button', { name: 'Fechar' }).click();
    await expect(dialogo).toHaveCount(0);
    await sino.click();
    await page.keyboard.press('Escape');
    await expect(dialogo).toHaveCount(0);
    await sino.click();
    await page.locator('.cdk-overlay-backdrop').click({ position: { x: 4, y: 4 } });
    await expect(dialogo).toHaveCount(0);
  });

  test('depois da data de validade o sininho some sozinho', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-11T09:00:00-04:00'));
    await new Site(page).abrir();
    await expect(page.getByRole('button', { name: /Avisos e promoções/ })).toHaveCount(0);
  });
});

test.describe('Galeria de fotos', () => {
  test('cada foto abre ampliada, com legenda e imagem carregada, e fecha', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    for (const legenda of GALERIA) {
      // A faixa de fotos anda sozinha; por isso o clique é forçado (sem esperar a miniatura ficar parada).
      await page.getByRole('button', { name: `Ampliar foto: ${legenda}` }).click({ force: true });
      const ampliada = page.locator('.mat-mdc-dialog-panel');
      await expect(ampliada.getByRole('img', { name: legenda })).toBeVisible();
      await expect(ampliada.getByText(legenda, { exact: true })).toBeVisible();
      expect(await ampliada.locator('img').evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), `foto "${legenda}" carregou`).toBe(true);
      await ampliada.getByRole('button', { name: 'Fechar' }).click();
      await expect(ampliada).toHaveCount(0);
    }
    expect(site.erros).toEqual([]);
  });

  test('a foto ampliada fecha com Esc e o foco volta à miniatura', async ({ page }) => {
    await new Site(page).abrir();
    const miniatura = page.getByRole('button', { name: 'Ampliar foto: Recepção' });
    await miniatura.click({ force: true });
    await expect(page.locator('.mat-mdc-dialog-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.mat-mdc-dialog-panel')).toHaveCount(0);
    await expect(miniatura).toBeFocused();
  });
});

test.describe('Dúvidas frequentes', () => {
  test('cada pergunta abre mostrando a resposta e só uma fica aberta por vez', async ({ page }) => {
    await new Site(page).abrir();
    const cabecalhos = page.locator('#duvidas mat-expansion-panel-header');
    await expect(cabecalhos).toHaveCount(PERGUNTAS.length);
    for (const [i, pergunta] of PERGUNTAS.entries()) {
      const cabecalho = page.locator('#duvidas mat-expansion-panel-header').filter({ hasText: pergunta });
      await cabecalho.click();
      await expect(cabecalho).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#duvidas mat-expansion-panel-header[aria-expanded="true"]'), 'só uma resposta aberta').toHaveCount(1);
      if (i > 0) await expect(page.locator('#duvidas mat-expansion-panel-header').filter({ hasText: PERGUNTAS[i - 1] })).toHaveAttribute('aria-expanded', 'false');
    }
  });

  test('o botão "Falar com a Equipe" leva ao WhatsApp com uma mensagem sobre dúvida', async ({ page }) => {
    await new Site(page).abrir();
    const wa = Site.whatsapp((await page.locator('.faq-help').getByRole('link', { name: 'Falar com a Equipe' }).getAttribute('href'))!);
    expect(wa.telefone).toBe(TELEFONE_DA_CLINICA);
    expect(wa.texto).toContain('dúvida');
  });
});
