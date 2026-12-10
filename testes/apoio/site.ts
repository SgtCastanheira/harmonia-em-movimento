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

  /** No celular a navegação vira um botão de menu. */
  menuDoCelularVisivel() {
    return this.page.getByRole('button', { name: 'Abrir menu' }).isVisible();
  }

  /** Vai para uma seção pelo menu (celular) ou pela barra de navegação (computador). */
  async irPara(rotulo: string) {
    if (await this.menuDoCelularVisivel()) {
      await this.page.getByRole('button', { name: 'Abrir menu' }).click();
      await this.page.getByRole('menuitem', { name: rotulo, exact: true }).click();
    } else {
      await this.page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: rotulo, exact: true }).click();
    }
  }

  /** Espera a rolagem (que é suave) parar de verdade: posição vertical estável por 400 ms. */
  async aguardarRolagemParar() {
    await this.page.evaluate(
      () =>
        new Promise<void>(resolve => {
          let ultimo = scrollY;
          let parado = 0;
          const t = setInterval(() => {
            if (Math.abs(scrollY - ultimo) < 0.5) parado += 50;
            else {
              parado = 0;
              ultimo = scrollY;
            }
            if (parado >= 400) {
              clearInterval(t);
              resolve();
            }
          }, 50);
        }),
    );
  }

  /**
   * Espera a seção encaixar sob o cabeçalho e confere que ela fica ali. "A rolagem parou" não basta como critério:
   * o Safari (WebKit) faz pausas no meio da rolagem suave e o Firefox só acerta o ponto final depois que as imagens
   * carregam, então medir na primeira pausa acusa desvios que não existem. Aqui se espera chegar (até 10 s) e,
   * depois, confere-se que a seção não saiu do lugar (o desvio que o usuário via no celular acontecia depois).
   */
  async aguardarEncaixe(id: string, tolerancia = 2, contexto = `distância entre o topo de #${id} e o cabeçalho`) {
    // Exceção legítima: a última seção só sobe até o cabeçalho se houver página suficiente abaixo dela. Em janelas
    // altas a página acaba antes; então o melhor possível é estar no fim da página, com a seção visível abaixo do cabeçalho.
    const folga = () =>
      this.page.evaluate(i => {
        const alvo = document.getElementById(i)!;
        const cabecalho = document.querySelector('.site-header')!;
        const distancia = Math.round(alvo.getBoundingClientRect().top - cabecalho.getBoundingClientRect().bottom);
        const noFimDaPagina = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        return noFimDaPagina && distancia > 0 ? 0 : Math.abs(distancia);
      }, id);
    await expect.poll(folga, { message: contexto, timeout: 10_000, intervals: [100, 150, 250] }).toBeLessThanOrEqual(tolerancia);
    await this.aguardarRolagemParar();
    expect(await folga(), `${contexto} (depois de assentar)`).toBeLessThanOrEqual(tolerancia);
  }

  /** Espera terminarem as animações e transições CSS dentro do elemento (ex.: o giro de um cartão). */
  static async aguardarAnimacoes(elemento: import('@playwright/test').Locator) {
    await elemento.evaluate(el => Promise.allSettled(el.getAnimations({ subtree: true }).map(a => a.finished)));
  }

  /** Rola sem animação (para preparar o cenário do teste). */
  async rolarPara(y: number | 'fim') {
    await this.page.evaluate(alvo => scrollTo({ top: alvo === 'fim' ? document.documentElement.scrollHeight : alvo, behavior: 'instant' }), y);
  }

  /** Distância em px entre o topo do destino e a borda de baixo do cabeçalho; 0 = encaixou. */
  distanciaDoCabecalho(id: string) {
    return this.page.evaluate(i => {
      const alvo = document.getElementById(i)!;
      const cabecalho = document.querySelector('.site-header')!;
      return Math.round(alvo.getBoundingClientRect().top - cabecalho.getBoundingClientRect().bottom);
    }, id);
  }

  /** Separa um link do WhatsApp em número e texto da mensagem. */
  static whatsapp(href: string) {
    const u = new URL(href);
    return { host: u.host, telefone: u.pathname.slice(1), texto: u.searchParams.get('text') ?? '' };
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
    await expect(this.page.locator('.mat-mdc-dialog-panel')).toBeVisible();
    await this.coletarLinks();
    await this.page.keyboard.press('Escape');
    await expect(this.page.locator('.mat-mdc-dialog-panel')).toHaveCount(0);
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

  /**
   * Elementos visíveis que passam da borda lateral da tela e não estão dentro de um contêiner
   * que recorte ou role de propósito (carrosséis, faixas). Cada item vem descrito em texto.
   */
  elementosQueEstouram(): Promise<string[]> {
    return this.page.evaluate(() => {
      const largura = document.documentElement.clientWidth;
      const descrever = (el: Element) => {
        const classes = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
        const texto = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${classes ? '.' + classes : ''} "${texto}"`;
      };
      const achados: string[] = [];
      for (const el of document.body.querySelectorAll('*')) {
        const estilo = getComputedStyle(el);
        if (estilo.display === 'none' || estilo.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right <= largura + 1 && r.left >= -1) continue;
        let recortado = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          if (getComputedStyle(p).overflowX !== 'visible') {
            recortado = true;
            break;
          }
        }
        if (!recortado) achados.push(`${descrever(el)} [${Math.round(r.left)} → ${Math.round(r.right)} de ${largura}]`);
      }
      return achados;
    });
  }

  /**
   * Textos que ficam parcialmente escondidos por um contêiner de tamanho fixo (overflow hidden/clip).
   * Ignora conteúdo que se move de propósito (animações), ícones de fonte e texto só para leitor de tela.
   */
  textoCortado(): Promise<string[]> {
    return this.page.evaluate(() => {
      const recorta = (e: Element) => {
        const s = getComputedStyle(e);
        return { x: s.overflowX === 'hidden' || s.overflowX === 'clip', y: s.overflowY === 'hidden' || s.overflowY === 'clip' };
      };
      const achados: string[] = [];
      const percorredor = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = percorredor.nextNode(); n; n = percorredor.nextNode()) {
        const texto = n.textContent?.trim();
        const pai = n.parentElement;
        if (!texto || !pai || pai.closest('mat-icon, .material-icons, script, style, noscript')) continue;
        const dono = getComputedStyle(pai);
        if (dono.display === 'none' || dono.visibility === 'hidden') continue;
        const faixa = document.createRange();
        faixa.selectNodeContents(n);
        const t = faixa.getBoundingClientRect();
        if (t.width === 0 || t.height === 0) continue;

        // Sobe até o primeiro ancestral que recorta; se algo no caminho se anima, o movimento é intencional.
        let animado = false;
        for (let e: Element | null = pai; e; e = e.parentElement) {
          if (getComputedStyle(e).animationName !== 'none') animado = true;
          const { x, y } = recorta(e);
          if (!x && !y) continue;
          const c = e.getBoundingClientRect();
          if (c.width <= 2 || c.height <= 2) break; // padrão "só para leitor de tela"
          const cortaDireita = x && t.right > c.right + 1;
          const cortaEsquerda = x && t.left < c.left - 1;
          const cortaBaixo = y && t.bottom > c.bottom + 1;
          const cortaTopo = y && t.top < c.top - 1;
          if (!animado && (cortaDireita || cortaEsquerda || cortaBaixo || cortaTopo)) {
            const classes = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
            achados.push(`"${texto.slice(0, 40)}" cortado por ${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${classes ? '.' + classes : ''}`);
          }
          break;
        }
      }
      return [...new Set(achados)];
    });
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
