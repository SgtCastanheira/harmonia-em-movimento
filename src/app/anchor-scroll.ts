import { ViewportScroller } from '@angular/common';
import { inject, provideAppInitializer } from '@angular/core';
import { Router, Scroll } from '@angular/router';
import { filter } from 'rxjs';

/** O cabeçalho é fixo: o topo do destino precisa parar logo abaixo dele. */
const headerHeight = () => document.querySelector('.site-header')?.getBoundingClientRect().height ?? 64;

const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
let cancelPrevious: (() => void) | null = null;
/** Tempo máximo que a conferência fica de olho no destino depois de um clique ou de abrir um link. */
const MAX_WATCH_MS = 10000;

/**
 * A rolagem suave calcula o ponto de chegada no começo. Se algo acima do destino mudar de altura
 * enquanto ela anda (fonte ou imagem que termina de carregar, sobretudo em rede lenta), ela para
 * fora do lugar. Quando a rolagem assenta, conferimos o destino e acertamos o que faltar.
 *
 * Enquanto a página ainda carrega (documento ou fontes), a conferência continua de olho: um link aberto direto
 * (".../#localizacao") recebe a página aos poucos, e no começo ela pode ser curta demais para levar a seção ao topo.
 * Só contam como correção as que de fato moveram a página; as que esbarraram no fim do documento são repetidas
 * quando ele cresce. Qualquer gesto da pessoa (toque, roda do mouse, tecla) cancela a conferência.
 */
function settleOnAnchor(id: string) {
  cancelPrevious?.();
  const begin = performance.now();
  let lastY = scrollY;
  let lastHeight = document.documentElement.scrollHeight;
  let stillSince = begin;
  let moved = false;
  let fixes = 0; // correções que de fato moveram a página
  let pending = false; // correção pedida e ainda sem movimento visto (a página pode estar no limite do documento)
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    USER_INPUT.forEach(t => removeEventListener(t, stop));
    if (cancelPrevious === stop) cancelPrevious = null;
  };
  cancelPrevious = stop;
  USER_INPUT.forEach(t => addEventListener(t, stop, { passive: true }));

  const stillLoading = () => document.readyState !== 'complete' || document.fonts?.status === 'loading';

  const step = (now: number) => {
    const target = document.getElementById(id);
    if (!target || now - begin > MAX_WATCH_MS) return stop();

    const height = document.documentElement.scrollHeight;
    if (height !== lastHeight) {
      // a página cresceu ou encolheu: espera ela assentar antes de conferir
      lastHeight = height;
      stillSince = now;
    }
    if (Math.abs(scrollY - lastY) > 0.5) {
      lastY = scrollY;
      stillSince = now;
      moved = true;
      if (pending) {
        pending = false;
        fixes++;
      }
    } else if (now - stillSince > (moved ? 150 : 700)) {
      // parada (ou nunca saiu do lugar): confere onde o destino ficou
      const off = target.getBoundingClientRect().top - headerHeight();
      if (Math.abs(off) <= 2 || fixes >= 3) {
        if (!stillLoading()) return stop(); // chegou (ou desistiu) e a página já terminou de carregar
      } else {
        pending = true;
        scrollBy({ top: off });
        stillSince = now;
        moved = true;
      }
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

/** Âncoras do menu, rodapé e botões: param abaixo do cabeçalho e terminam no lugar certo. */
export function provideAnchorScroll() {
  return provideAppInitializer(() => {
    // O Router ignora `scroll-margin` do CSS, então o deslocamento do cabeçalho vai no ViewportScroller.
    inject(ViewportScroller).setOffset(() => [0, headerHeight()]);
    inject(Router).events
      .pipe(filter((e): e is Scroll => e instanceof Scroll && !!e.anchor))
      .subscribe(e => settleOnAnchor(e.anchor!));
  });
}
