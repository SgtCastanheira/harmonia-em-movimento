import { expect, type Page } from '@playwright/test';

export type LinkDaPagina = {
  href: string;
  atributo: string | null;
  host: string;
  protocolo: string;
  alvo: string;
  rel: string;
  mesmaOrigem: boolean;
  texto: string;
};

/** Page Object do site: abre páginas, coleta links e registra erros e diálogos inesperados. */
export class Site {
  readonly erros: string[] = [];
  readonly dialogos: string[] = [];
  private readonly vistos = new Map<string, LinkDaPagina>();

  constructor(readonly page: Page) {
    page.on('pageerror', e => this.erros.push(e.message));
    page.on('dialog', d => {
      this.dialogos.push(d.message());
      void d.dismiss();
    });
  }

  /** Abre uma rota (relativa ao endereço do site) e espera o conteúdo principal aparecer. */
  async abrir(caminho = '') {
    await this.page.goto(caminho);
    await expect(this.page.locator('app-root h1').first()).toBeVisible();
  }

  /** Guarda os links que estão na página agora. Chame de novo depois de cada ação que mostre links novos. */
  async coletarLinks() {
    const origem = new URL(this.page.url()).origin;
    const links = await this.page.$$eval('a[href]', as =>
      as.map(a => ({
        href: (a as HTMLAnchorElement).href,
        atributo: a.getAttribute('href'),
        alvo: a.getAttribute('target') ?? '',
        rel: a.getAttribute('rel') ?? '',
        texto: (a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 50),
      })),
    );
    for (const l of links) {
      const u = new URL(l.href);
      this.vistos.set(`${l.href}|${l.alvo}|${l.rel}`, { ...l, host: u.host, protocolo: u.protocol, mesmaOrigem: u.origin === origem });
    }
  }

  get links(): LinkDaPagina[] {
    return [...this.vistos.values()];
  }

  /** Percorre o que só mostra links depois de uma ação: metas do guia e o diálogo de avisos. */
  async revelarLinksDaHome() {
    await this.coletarLinks();
    const metas = this.page.locator('.goal');
    const n = await metas.count();
    for (let i = 0; i < n; i++) {
      await metas.nth(i).click();
      await this.coletarLinks();
    }
    await this.page.getByRole('button', { name: /avisos e promo/i }).click();
    await expect(this.page.locator('.cdk-overlay-pane')).toBeVisible();
    await this.coletarLinks();
    await this.page.keyboard.press('Escape');
    await expect(this.page.locator('.cdk-overlay-pane')).toHaveCount(0);
  }

  /** Cada plano pronto leva ao resumo do assistente, onde aparece o link do WhatsApp daquele plano. */
  async revelarLinksDosPlanos() {
    await this.abrir('planos-pilates');
    await this.coletarLinks();
    const total = await this.page.locator('.rp').count();
    expect(total, 'a página de planos deve listar planos prontos').toBeGreaterThan(0);
    for (let i = 0; i < total; i++) {
      await this.abrir('planos-pilates');
      await this.page.locator('.rp .pr-more').nth(i).click();
      await expect(this.page.locator('.pw-step h3')).toHaveText('Seu Plano Está Pronto');
      await this.coletarLinks();
    }
  }

  /** Rola a página em passos até o fim para disparar imagens e quadros de carregamento tardio. */
  async rolarAteOFim() {
    await this.page.evaluate(async () => {
      const pausa = (ms: number) => new Promise(r => setTimeout(r, ms));
      const passo = Math.max(400, Math.floor(innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
        scrollTo({ top: y, behavior: 'instant' });
        await pausa(80);
      }
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    });
    // O mapa do Google nunca deixa a rede "ociosa"; esperar as imagens da própria página é determinístico.
    // Imagens escondidas (ex.: o mockup do Instagram em telas estreitas) nunca carregam e ficam de fora.
    await this.page.waitForFunction(() => [...document.images].filter(i => i.getClientRects().length > 0).every(i => i.complete));
  }
}
