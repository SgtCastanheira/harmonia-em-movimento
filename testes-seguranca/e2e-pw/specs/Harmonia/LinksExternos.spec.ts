import { expect, test } from '@playwright/test';
import { DOMINIOS_DE_LINK, TELEFONE_DA_CLINICA } from '../../fixtures/Harmonia/alvos';
import { Site, type LinkDaPagina } from '../../pages/Harmonia/Site';

/** Lista todos os problemas de uma vez, em vez de parar no primeiro. */
function problemasDeLinks(links: LinkDaPagina[]): string[] {
  const problemas: string[] = [];
  for (const l of links) {
    const onde = `"${l.texto || l.atributo}" → ${l.href}`;
    if (/^(javascript|data|vbscript|file):/i.test(l.atributo ?? '')) problemas.push(`esquema perigoso: ${onde}`);
    if (l.mesmaOrigem) continue;
    if (l.protocolo !== 'https:') problemas.push(`sem HTTPS: ${onde}`);
    if (!DOMINIOS_DE_LINK.includes(l.host)) problemas.push(`domínio fora da lista: ${onde}`);
    if (l.alvo !== '_blank') problemas.push(`link externo não abre em nova aba: ${onde}`);
    if (!/\bnoopener\b/.test(l.rel)) problemas.push(`sem rel="noopener": ${onde}`);
  }
  return problemas;
}

test.describe('Links externos', () => {
  test('na página inicial, todo link para fora é seguro', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.revelarLinksDaHome();
    expect(site.links.filter(l => !l.mesmaOrigem).length, 'a página deve ter links externos').toBeGreaterThan(5);
    expect(problemasDeLinks(site.links), 'links com problema').toEqual([]);
  });

  test('na página de planos, todo link para fora é seguro', async ({ page }) => {
    const site = new Site(page);
    await site.revelarLinksDosPlanos();
    expect(site.links.filter(l => !l.mesmaOrigem).length, 'a página deve ter links externos').toBeGreaterThan(5);
    expect(problemasDeLinks(site.links), 'links com problema').toEqual([]);
  });

  test('todo link do WhatsApp aponta para o número da clínica e leva só texto simples', async ({ page }) => {
    const site = new Site(page);
    await site.abrir();
    await site.revelarLinksDaHome();
    const wa = site.links.filter(l => l.host === 'wa.me');
    expect(wa.length, 'a página deve ter links do WhatsApp').toBeGreaterThan(3);
    const problemas: string[] = [];
    for (const l of wa) {
      const u = new URL(l.href);
      const texto = u.searchParams.get('text') ?? '';
      if (u.pathname.slice(1) !== TELEFONE_DA_CLINICA) problemas.push(`número diferente (${u.pathname}) em "${l.texto}"`);
      if (!texto) problemas.push(`sem mensagem pré-preenchida em "${l.texto}"`);
      if (texto.length > 700) problemas.push(`mensagem longa demais (${texto.length}) em "${l.texto}"`);
      if (/https?:\/\//i.test(texto)) problemas.push(`mensagem com endereço de site em "${l.texto}": ${texto}`);
    }
    expect(problemas, 'links do WhatsApp com problema').toEqual([]);
  });

  test('a aba aberta por um link externo não enxerga a janela de origem', async ({ page, context }) => {
    // Sem internet de verdade: a página de destino é simulada.
    await context.route('https://wa.me/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>wa</title>' }));
    const site = new Site(page);
    await site.abrir();
    const [aba] = await Promise.all([page.waitForEvent('popup'), page.locator('a.fab').click()]);
    await aba.waitForLoadState();
    expect(await aba.evaluate(() => window.opener)).toBeNull();
  });
});
