import { expect, test, type Page } from '@playwright/test';
import { TELEFONE_DA_CLINICA } from '../apoio/alvos';
import { Site } from '../apoio/site';

const PLANOS_PRONTOS = [
  { titulo: 'Para Começar', modalidade: 'Pilates Clássico', perfil: 'Individual · 1 pessoa', freq: 1 },
  { titulo: 'Constância', modalidade: 'Mat Pilates', perfil: 'Individual · 1 pessoa', freq: 2 },
  { titulo: 'Com Olhar Clínico', modalidade: 'Pilates Clínico', perfil: 'Individual · 1 pessoa', freq: 2 },
  { titulo: 'Para os Pequenos', modalidade: 'Mat Pilates Kids', perfil: 'Kids · Crianças', freq: 2 },
  { titulo: 'Em Dupla', modalidade: 'Pilates Clássico', perfil: 'Casal · 2 pessoas', freq: 2 },
  { titulo: 'Em Família', modalidade: 'Mat Pilates', perfil: 'Família · 4 pessoas', freq: 2 },
];

/**
 * Todas as combinações que o assistente oferece. O oráculo é escrito à mão (não lido do código do site):
 * modalidade → perfis possíveis (botão, texto no resumo, trecho da mensagem) → frequências possíveis.
 */
type Perfil = { sub: string; resumo: string; mensagem: string; freqs: number[] };
const INDIVIDUAL: Perfil = { sub: '1 pessoa', resumo: 'Individual · 1 pessoa', mensagem: 'perfil Individual', freqs: [1, 2] };
const CASAL: Perfil = { sub: '2 pessoas', resumo: 'Casal · 2 pessoas', mensagem: 'perfil Casal', freqs: [1, 2] };
const FAMILIA3: Perfil = { sub: '3 pessoas', resumo: 'Família · 3 pessoas', mensagem: 'perfil Família (3 pessoas)', freqs: [1, 2] };
const FAMILIA4: Perfil = { sub: '4 pessoas', resumo: 'Família · 4 pessoas', mensagem: 'perfil Família (4 pessoas)', freqs: [1, 2] };
const MODALIDADES: { nome: string; perfis: Perfil[] }[] = [
  { nome: 'Pilates Clássico', perfis: [INDIVIDUAL, CASAL, FAMILIA3, FAMILIA4] },
  { nome: 'Pilates Clínico', perfis: [INDIVIDUAL] },
  { nome: 'Mat Pilates', perfis: [{ ...INDIVIDUAL, freqs: [1, 2, 3] }, CASAL, FAMILIA3, FAMILIA4] },
  { nome: 'Mat Pilates Kids', perfis: [{ sub: 'Crianças', resumo: 'Kids · Crianças', mensagem: 'perfil Kids', freqs: [1, 2, 3] }] },
];

const resumo = (page: Page) => page.locator('.pw-sum');
const etapa = (page: Page) => page.locator('.pw-step h3');

/** Confere o resumo do assistente e o link do WhatsApp que ele monta. */
async function conferirResumo(page: Page, modalidade: string, perfil: string, mensagemPerfil: string, freq: number) {
  await expect(etapa(page)).toHaveText('Seu Plano Está Pronto');
  await expect(resumo(page).locator('dd').nth(0)).toContainText(modalidade);
  await expect(resumo(page).locator('dd').nth(1)).toContainText(perfil);
  await expect(resumo(page).locator('dd').nth(2)).toContainText(`${freq}× por semana`);
  const wa = Site.whatsapp((await page.locator('.pw-step a.wa-cta').getAttribute('href'))!);
  expect(wa.host).toBe('wa.me');
  expect(wa.telefone).toBe(TELEFONE_DA_CLINICA);
  expect(wa.texto).toBe(`Olá! Quero montar meu plano de Pilates: ${modalidade}, ${mensagemPerfil}, ${freq}× por semana. Gostaria de saber valores e horários disponíveis.`);
}

test.describe('Página de planos', () => {
  test('lista os planos prontos e cada um abre o assistente já no resumo, com a mensagem certa', async ({ page }) => {
    const site = new Site(page);
    await site.abrir('planos-pilates');
    await expect(page.locator('.rp')).toHaveCount(PLANOS_PRONTOS.length);

    for (const p of PLANOS_PRONTOS) {
      await site.abrir('planos-pilates');
      const cartao = page.locator('.rp').filter({ has: page.getByRole('heading', { name: p.titulo, exact: true }) });
      await expect(cartao.locator('.rp-tags')).toContainText(p.modalidade);
      await expect(cartao.locator('.rp-tags')).toContainText(`${p.freq}× por semana`);
      await cartao.getByRole('button', { name: /Escolher Este Plano/ }).click();
      await expect(page.getByRole('tab', { name: /Monte o Seu/ })).toHaveAttribute('aria-selected', 'true');
      const mensagemPerfil = p.perfil.startsWith('Família') ? 'perfil Família (4 pessoas)' : `perfil ${p.perfil.split(' · ')[0]}`;
      await conferirResumo(page, p.modalidade, p.perfil, mensagemPerfil, p.freq);
    }
  });

  test('as abas alternam entre planos prontos e o assistente', async ({ page }) => {
    await new Site(page).abrir('planos-pilates');
    const prontos = page.getByRole('tab', { name: /Planos Prontos/ });
    const montar = page.getByRole('tab', { name: /Monte o Seu/ });
    await expect(prontos).toHaveAttribute('aria-selected', 'true');
    await montar.click();
    await expect(montar).toHaveAttribute('aria-selected', 'true');
    await expect(etapa(page)).toHaveText('Qual Modalidade Combina com Você?');
    await expect(page.locator('.rp')).toHaveCount(0);
    await prontos.click();
    await expect(page.locator('.rp')).toHaveCount(PLANOS_PRONTOS.length);
  });

  for (const [botao, aba] of [
    ['Montar Meu Plano', /Monte o Seu/],
    ['Planos Prontos', /Planos Prontos/],
  ] as const) {
    test(`o botão "${botao}" do topo rola até a seção e abre a aba certa`, async ({ page }) => {
      const site = new Site(page);
      await site.abrir('planos-pilates');
      await page.locator('.plans-hero').getByRole('link', { name: botao }).click();
      await expect(page).toHaveURL(/#montar$/);
      await expect(page.getByRole('tab', { name: aba })).toHaveAttribute('aria-selected', 'true');
      await site.aguardarEncaixe('montar');
    });
  }

  test('as informações importantes abrem uma a uma', async ({ page }) => {
    await new Site(page).abrir('planos-pilates');
    const perguntas = page.locator('mat-expansion-panel-header');
    await expect(perguntas).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await perguntas.nth(i).click();
      await expect(perguntas.nth(i)).toHaveAttribute('aria-expanded', 'true');
    }
  });

  test('os links da página levam aonde dizem', async ({ page }) => {
    const site = new Site(page);
    await site.abrir('planos-pilates');
    await page.getByRole('link', { name: 'Voltar à página inicial' }).click();
    await expect(page.locator('app-root h1')).toContainText('Saúde que Inspira');
    await site.abrir('planos-pilates');
    await page.getByRole('link', { name: /Benefícios e Condições/ }).click();
    await expect(page).toHaveURL(/#convenios$/);
    await site.aguardarEncaixe('convenios');
  });
});

test.describe('Assistente "Monte Seu Plano" (página inicial)', () => {
  test('o resumo permite alterar cada escolha e as barras de etapa navegam', async ({ page }) => {
    await new Site(page).abrir();
    const planner = page.locator('#pilates');
    await planner.locator('.pw-mod').filter({ has: page.getByText('Mat Pilates', { exact: true }) }).click();
    await expect(etapa(page)).toHaveText('Quem Vai Praticar?');
    await planner.locator('.pw-opt').filter({ hasText: '2 pessoas' }).click();
    await expect(etapa(page)).toHaveText('Quantas Vezes por Semana?');
    await planner.locator('.pw-opt').filter({ hasText: /^2×/ }).click();
    await conferirResumo(page, 'Mat Pilates', 'Casal · 2 pessoas', 'perfil Casal', 2);

    // "Alterar" volta à etapa certa e, ao escolher, retorna direto ao resumo.
    await resumo(page).locator('div').filter({ hasText: /^Frequência/ }).getByRole('button', { name: 'Alterar' }).click();
    await expect(etapa(page)).toHaveText('Quantas Vezes por Semana?');
    await planner.locator('.pw-opt').filter({ hasText: /^1×/ }).click();
    await conferirResumo(page, 'Mat Pilates', 'Casal · 2 pessoas', 'perfil Casal', 1);

    // Barras de etapa: a primeira volta à modalidade e a última ao resumo.
    const barras = planner.locator('.sbar');
    await expect(barras).toHaveCount(4);
    await barras.first().click();
    await expect(etapa(page)).toHaveText('Qual Modalidade Combina com Você?');
    await barras.last().click();
    await expect(etapa(page)).toHaveText('Seu Plano Está Pronto');
    await expect(planner.getByRole('link', { name: /Planos/ })).toHaveAttribute('href', /planos-pilates$/);
  });

  test('uma etapa ainda não alcançada não pode ser aberta pelas barras', async ({ page }) => {
    await new Site(page).abrir();
    const barras = page.locator('#pilates .sbar');
    await expect(barras.nth(0)).toBeEnabled();
    for (const i of [1, 2, 3]) await expect(barras.nth(i)).toBeDisabled();
  });

  // Percorre todas as combinações possíveis (22) e confere a mensagem do WhatsApp de cada uma.
  test.describe('todas as combinações', () => {
    test.skip(({ browserName }) => browserName !== 'chromium', 'a travessia completa roda no Chrome; os outros navegadores têm o teste acima');

    for (const m of MODALIDADES) {
      for (const p of m.perfis) {
        for (const f of p.freqs) {
          test(`${m.nome} · ${p.resumo} · ${f}× por semana`, async ({ page }) => {
            await new Site(page).abrir();
            const planner = page.locator('#pilates');
            await planner.locator('.pw-mod').filter({ has: page.getByText(m.nome, { exact: true }) }).click();
            if (m.perfis.length > 1) {
              await expect(etapa(page)).toHaveText('Quem Vai Praticar?');
              await planner.locator('.pw-opt').filter({ hasText: p.sub }).click();
            }
            await expect(etapa(page)).toHaveText('Quantas Vezes por Semana?');
            await expect(planner.locator('.pw-opt'), 'frequências oferecidas').toHaveCount(p.freqs.length);
            await planner.locator('.pw-opt').filter({ hasText: new RegExp(`^${f}×`) }).click();
            await conferirResumo(page, m.nome, p.resumo, p.mensagem, f);
          });
        }
      }
    }
  });
});
