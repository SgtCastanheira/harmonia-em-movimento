import { expect, test, type Page } from '@playwright/test';
import { TELEFONE_DA_CLINICA } from '../apoio/alvos';
import { Site } from '../apoio/site';

const ROTAS = [
  { nome: 'início', caminho: '' },
  { nome: 'planos', caminho: 'planos-pilates' },
];

const conteudo = (page: Page, seletor: string) => page.locator(seletor).first().getAttribute('content');

/** Caminho do site em produção, tirado dos endereços absolutos que a página declara. */
const CAMINHO_EM_PRODUCAO = '/harmonia-em-movimento/';

/** Endereço absoluto declarado na página → endereço equivalente no ambiente que está sendo testado. */
function noAmbiente(absoluto: string, baseURL: string) {
  const u = new URL(absoluto);
  return new URL(u.pathname.replace(CAMINHO_EM_PRODUCAO, '') + u.search, baseURL).toString();
}

test.describe('Busca e compartilhamento', () => {
  for (const rota of ROTAS) {
    test.describe(`página ${rota.nome}`, () => {
      test('idioma, título, descrição e janela de visualização', async ({ page }) => {
        await new Site(page).abrir(rota.caminho);
        expect(await page.locator('html').getAttribute('lang')).toBe('pt-BR');

        const titulo = await page.title();
        expect(titulo.length, `título: "${titulo}"`).toBeGreaterThanOrEqual(20);
        expect(titulo.length, `título: "${titulo}"`).toBeLessThanOrEqual(70);

        const descricao = (await conteudo(page, 'meta[name="description"]')) ?? '';
        expect(descricao.length, `descrição: "${descricao}"`).toBeGreaterThanOrEqual(70);
        expect(descricao.length, `descrição: "${descricao}"`).toBeLessThanOrEqual(170);

        const viewport = (await conteudo(page, 'meta[name="viewport"]')) ?? '';
        expect(viewport).toContain('width=device-width');
        expect(viewport, 'a pessoa precisa poder ampliar a página').not.toMatch(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/);

        const robots = (await page.locator('meta[name="robots"]').count()) ? ((await conteudo(page, 'meta[name="robots"]')) ?? '') : '';
        expect(robots, 'a página não pode pedir para ficar fora da busca').not.toMatch(/noindex/i);
      });

      test('um único h1 e títulos em ordem, sem pular nível', async ({ page }) => {
        await new Site(page).abrir(rota.caminho);
        const niveis = await page.$$eval('h1, h2, h3, h4, h5, h6', hs => hs.map(h => Number(h.tagName[1])));
        expect(niveis.filter(n => n === 1), 'quantidade de h1').toHaveLength(1);
        expect(niveis[0], 'o primeiro título é o h1').toBe(1);
        const saltos = niveis.flatMap((n, i) => (i > 0 && n > niveis[i - 1]! + 1 ? [`h${niveis[i - 1]} → h${n} (posição ${i + 1})`] : []));
        expect(saltos, 'títulos que pulam de nível').toEqual([]);
      });

      test('endereço canônico e dados de compartilhamento (Open Graph e Twitter)', async ({ page, baseURL, request }) => {
        await new Site(page).abrir(rota.caminho);
        const canonico = await page.locator('link[rel="canonical"]').first().getAttribute('href');
        expect(canonico, 'link canônico').toMatch(/^https:\/\//);

        const og = async (p: string) => conteudo(page, `meta[property="og:${p}"]`);
        expect(await og('type')).toBe('website');
        expect(await og('locale')).toBe('pt_BR');
        expect(await og('site_name')).toBe('Harmonia em Movimento');
        expect(await og('title'), 'og:title').toBe(await page.title());
        expect(await og('description'), 'og:description').toBe(await conteudo(page, 'meta[name="description"]'));
        expect(await og('url'), 'og:url igual ao link canônico').toBe(canonico);
        expect(await conteudo(page, 'meta[name="twitter:card"]')).toBe('summary_large_image');

        const imagem = await og('image');
        expect(imagem, 'og:image').toMatch(/^https:\/\//);
        expect(await og('image:alt'), 'texto alternativo da imagem de compartilhamento').toBeTruthy();
        // A imagem que aparece na prévia do WhatsApp precisa existir, ser imagem e não ser pesada.
        const resposta = await request.get(noAmbiente(imagem!, baseURL!));
        expect(resposta.status(), 'a imagem de compartilhamento deve abrir').toBe(200);
        expect(resposta.headers()['content-type']).toMatch(/^image\//);
        expect((await resposta.body()).length, 'bytes da imagem de compartilhamento').toBeLessThan(600 * 1024);
      });
    });
  }

  test('título e descrição são diferentes em cada página', async ({ page }) => {
    const site = new Site(page);
    const dados: { titulo: string; descricao: string | null }[] = [];
    for (const rota of ROTAS) {
      await site.abrir(rota.caminho);
      dados.push({ titulo: await page.title(), descricao: await conteudo(page, 'meta[name="description"]') });
    }
    const [inicio, planos] = dados;
    expect(inicio!.titulo).not.toBe(planos!.titulo);
    expect(inicio!.descricao).not.toBe(planos!.descricao);
  });

  test('dados estruturados (JSON-LD) descrevem a clínica com as mesmas informações da página', async ({ page }) => {
    await new Site(page).abrir();
    const blocos = await page.$$eval('script[type="application/ld+json"]', s => s.map(x => x.textContent ?? ''));
    expect(blocos.length, 'blocos JSON-LD').toBeGreaterThan(0);
    const dados = JSON.parse(blocos[0]!);
    expect(dados['@context']).toMatch(/schema\.org/);
    expect([dados['@type']].flat()).toContain('MedicalClinic');
    expect(dados.name).toBe('Harmonia em Movimento');
    expect(String(dados.telephone).replace(/\D/g, '')).toBe(TELEFONE_DA_CLINICA);
    expect(dados.url).toMatch(/^https:\/\//);
    expect([dados.image].flat()[0]).toMatch(/^https:\/\//);
    expect(dados.address).toMatchObject({ '@type': 'PostalAddress', addressLocality: 'Cuiabá', addressRegion: 'MT', postalCode: '78058-150', addressCountry: 'BR' });
    expect(dados.address.streetAddress).toContain('Rua Jaburu');
    expect(dados.sameAs).toContain('https://www.instagram.com/hmoviment/');

    // Os horários do JSON-LD têm de bater com os que a pessoa vê na seção "Onde estamos".
    const horarios: { dayOfWeek: string | string[]; opens: string; closes: string }[] = dados.openingHoursSpecification;
    const resumo = horarios.map(h => `${[h.dayOfWeek].flat().map(d => d.replace('https://schema.org/', '')).join(',')} ${h.opens}-${h.closes}`);
    expect(resumo).toEqual(
      expect.arrayContaining([
        'Monday,Tuesday,Wednesday,Thursday,Friday 08:00-12:00',
        'Monday,Tuesday,Wednesday,Thursday,Friday 14:00-21:00',
        'Saturday 08:00-12:00',
      ]),
    );
    const visivel = await page.locator('.hours ul').innerText();
    expect(visivel).toMatch(/Segunda a Sexta[\s\S]*08h às 12h · 14h às 21h/);
    expect(visivel).toMatch(/Sábado[\s\S]*08h às 12h/);
  });

  test('ícones do navegador e do celular existem', async ({ page, request }) => {
    await new Site(page).abrir();
    for (const seletor of ['link[rel="icon"]', 'link[rel="apple-touch-icon"]']) {
      const href = await page.locator(seletor).first().getAttribute('href');
      expect(href, seletor).toBeTruthy();
      const r = await request.get(new URL(href!, page.url()).toString());
      expect(r.status(), `${seletor} → ${href}`).toBe(200);
      expect(r.headers()['content-type'], `${seletor} → ${href}`).toMatch(/^image\//);
    }
  });

  test('o HTML bruto de cada página (sem rodar JavaScript) já traz título, descrição e endereço canônico próprios', async ({ request, baseURL }) => {
    const local = ['localhost', '127.0.0.1'].includes(new URL(baseURL!).hostname);
    if (local) {
      // O ng serve entrega o mesmo index.html para qualquer rota; a página própria só existe no build de produção
      // (servido por apoio/servidor-pages.mjs) e no site publicado.
      const [a, b] = await Promise.all([request.get(''), request.get('planos-pilates/')]);
      const titulo = async (r: typeof a) => (await r.text()).match(/<title>([^<]*)<\/title>/)?.[1];
      test.skip((await titulo(a)) === (await titulo(b)), 'servidor de desenvolvimento: sem página física por rota (use o build de produção para conferir isto)');
    }
    const esperado = [
      { caminho: '', titulo: /Harmonia em Movimento/, canonico: /\/harmonia-em-movimento\/$/ },
      { caminho: 'planos-pilates/', titulo: /Planos de Pilates/, canonico: /\/harmonia-em-movimento\/planos-pilates\/$/ },
    ];
    const descricoes: string[] = [];
    for (const e of esperado) {
      const r = await request.get(e.caminho);
      expect(r.status(), `status de /${e.caminho}`).toBe(200);
      const html = await r.text();
      expect(html.match(/<title>([^<]*)<\/title>/)?.[1], `título de /${e.caminho}`).toMatch(e.titulo);
      expect(html.match(/<link rel="canonical" href="([^"]*)">/)?.[1], `canônico de /${e.caminho}`).toMatch(e.canonico);
      expect(html.match(/<meta property="og:url" content="([^"]*)">/)?.[1], `og:url de /${e.caminho}`).toMatch(e.canonico);
      descricoes.push(html.match(/<meta name="description" content="([^"]*)">/)?.[1] ?? '');
    }
    expect(descricoes[0], 'a descrição da página de planos é diferente da inicial').not.toBe(descricoes[1]);
  });

  test('sitemap.xml lista as duas páginas com endereços completos', async ({ request, baseURL }) => {
    const r = await request.get('sitemap.xml');
    expect(r.status()).toBe(200);
    expect(r.headers()['content-type']).toMatch(/xml/);
    const xml = await r.text();
    expect(xml).toContain('http://www.sitemaps.org/schemas/sitemap/0.9');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]!);
    expect(locs, 'endereços do sitemap').toEqual(['https://sgtcastanheira.github.io/harmonia-em-movimento/', 'https://sgtcastanheira.github.io/harmonia-em-movimento/planos-pilates/']);
    // Cada endereço do sitemap tem de abrir de verdade no ambiente testado.
    for (const loc of locs) {
      const aberto = await request.get(noAmbiente(loc, baseURL!));
      expect(aberto.status(), loc).toBe(200);
    }
  });

  test('robots.txt não bloqueia o site e aponta o sitemap', async ({ request }) => {
    const r = await request.get('robots.txt');
    expect(r.status()).toBe(200);
    const texto = await r.text();
    expect(texto).not.toMatch(/^\s*Disallow:\s*\/\s*$/im);
    expect(texto).toMatch(/^Sitemap:\s*https:\/\/\S+\/sitemap\.xml\s*$/im);
  });
});

test.describe('Sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('quem não roda JavaScript (ou um robô simples) ainda encontra nome, endereço, telefone e o link do WhatsApp', async ({ page }) => {
    await page.goto('');
    const texto = await page.locator('body').innerText();
    expect(texto).toContain('Harmonia em Movimento');
    expect(texto).toContain('Cuiabá');
    expect(texto).toContain('Rua Jaburu');
    expect(texto).toContain('(65) 99638-6705');
    const links = await page.$$eval('body a[href]', as => as.map(a => (a as HTMLAnchorElement).href));
    expect(links.some(h => new URL(h).host === 'wa.me' && new URL(h).pathname === `/${TELEFONE_DA_CLINICA}`), 'link do WhatsApp com o número da clínica').toBe(true);
  });
});
