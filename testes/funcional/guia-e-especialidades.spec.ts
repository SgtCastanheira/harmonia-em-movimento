import { expect, test } from '@playwright/test';
import { TELEFONE_DA_CLINICA } from '../apoio/alvos';
import { Site } from '../apoio/site';

const OBJETIVOS = [
  { rotulo: 'Dor ou Lesão', servico: 'Fisioterapia', trecho: 'Meu objetivo é: dor ou lesão' },
  { rotulo: 'Recuperação / Pós-Operatório', servico: 'Fisioterapia', trecho: 'Meu objetivo é: recuperação / pós-operatório' },
  { rotulo: 'Fortalecer e Ganhar Mobilidade', servico: 'Pilates', trecho: 'Meu objetivo é: fortalecer e ganhar mobilidade' },
  { rotulo: 'Criança', servico: 'Pilates', trecho: 'Meu objetivo é: criança' },
  { rotulo: 'Gestante', servico: 'Pilates', trecho: 'Meu objetivo é: gestante' },
  { rotulo: 'Ansiedade e Emoções', servico: 'Psicologia', trecho: 'Meu objetivo é: ansiedade e emoções' },
  { rotulo: 'Relaxar e Aliviar Tensões', servico: 'Massoterapia', trecho: 'Meu objetivo é: relaxar e aliviar tensões' },
  { rotulo: 'Ainda Não Sei', servico: 'Orientação da equipe', trecho: 'Ainda não sei qual atendimento procurar' },
];

const SERVICOS = [
  { id: 'fisioterapia', nome: 'Fisioterapia', trecho: 'saber mais sobre a Fisioterapia' },
  { id: 'pilates', nome: 'Pilates', trecho: 'saber mais sobre o Pilates' },
  { id: 'psicologia', nome: 'Psicologia', trecho: 'atendimento de Psicologia' },
  { id: 'massoterapia', nome: 'Massoterapia', trecho: 'saber mais sobre a Massoterapia' },
];

test.describe('Guia "Qual atendimento combina com você?"', () => {
  for (const o of OBJETIVOS) {
    test(`"${o.rotulo}" sugere ${o.servico} e leva ao WhatsApp com a mensagem certa`, async ({ page }) => {
      await new Site(page).abrir();
      const meta = page.locator('.goal').filter({ has: page.getByText(o.rotulo, { exact: true }) });
      await meta.click();
      await expect(meta).toHaveAttribute('aria-expanded', 'true');
      const resultado = page.locator('.result');
      await expect(resultado).toHaveCount(1);
      await expect(resultado.locator('h3')).toHaveText(o.servico);
      const wa = Site.whatsapp((await resultado.locator('a.wa-cta').getAttribute('href'))!);
      expect(wa.host).toBe('wa.me');
      expect(wa.telefone).toBe(TELEFONE_DA_CLINICA);
      expect(wa.texto).toContain(o.trecho);
    });
  }

  test('escolher outro objetivo troca a sugestão e tocar de novo no mesmo recolhe', async ({ page }) => {
    await new Site(page).abrir();
    const primeira = page.locator('.goal').nth(0);
    const segunda = page.locator('.goal').nth(2);
    await primeira.click();
    await segunda.click();
    await expect(page.locator('.result'), 'só uma sugestão aberta por vez').toHaveCount(1);
    await expect(primeira).toHaveAttribute('aria-expanded', 'false');
    await segunda.click();
    await expect(page.locator('.result')).toHaveCount(0);
    await expect(segunda).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('Cartões das especialidades', () => {
  for (const s of SERVICOS) {
    test(`${s.nome}: vira ao passar o mouse ou tocar, o botão do verso responde e o cartão desvira`, async ({ page }) => {
      await new Site(page).abrir();
      const cartao = page.locator(`#esp-${s.id}`);
      await cartao.scrollIntoViewIfNeeded();
      const comMouse = await page.evaluate(() => matchMedia('(hover: hover)').matches);

      // No celular os cartões ficam numa fileira lateral que anda sozinha: não dá para esperá-la "parada",
      // então o cartão é trazido à vista por rolagem e o toque é forçado.
      if (comMouse) await cartao.hover();
      else {
        await cartao.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
        await cartao.locator('.front').tap({ force: true });
      }
      await expect(cartao).toHaveClass(/flipped/);
      await expect(cartao.locator('.front')).toHaveAttribute('aria-expanded', 'true');
      await Site.aguardarAnimacoes(cartao);

      const botao = cartao.locator('a.wa-cta');
      await botao.click({ trial: true }); // só passa se o botão realmente recebe o clique (não está coberto pela frente)
      const wa = Site.whatsapp((await botao.getAttribute('href'))!);
      expect(wa.telefone).toBe(TELEFONE_DA_CLINICA);
      expect(wa.texto).toContain(s.trecho);

      if (comMouse) {
        await page.mouse.move(2, 2);
      } else {
        await cartao.locator('.flip-back').tap({ force: true });
      }
      await expect(cartao).not.toHaveClass(/flipped/);
    });
  }

  test('o botão do verso abre uma única janela do WhatsApp, sem tocar no site do WhatsApp de verdade', async ({ page, context }) => {
    // O destino é interceptado: o teste confere o endereço aberto, sem fazer requisição ao WhatsApp.
    await context.route(url => url.hostname === 'wa.me', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>wa</title>' }));
    await new Site(page).abrir();
    const cartao = page.locator('#esp-pilates');
    await cartao.scrollIntoViewIfNeeded();
    if (await page.evaluate(() => matchMedia('(hover: hover)').matches)) await cartao.hover();
    else {
      await cartao.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
      await cartao.locator('.front').tap({ force: true });
    }
    await Site.aguardarAnimacoes(cartao);
    const [aberta] = await Promise.all([context.waitForEvent('page'), cartao.locator('a.wa-cta').click()]);
    expect(new URL(aberta.url()).host).toBe('wa.me');
    expect(await aberta.evaluate(() => window.opener), 'a janela aberta não tem acesso à página de origem').toBeNull();
    expect(context.pages()).toHaveLength(2);
  });
});
