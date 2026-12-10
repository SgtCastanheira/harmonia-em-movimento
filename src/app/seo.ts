import { DOCUMENT } from '@angular/common';
import { inject, provideAppInitializer } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * Endereço do site publicado. Os rastreadores de busca e de redes sociais leem o HTML sem executar JavaScript,
 * por isso o index.html traz os mesmos endereços. Ao mudar o endereço do site, atualize os dois lugares
 * (e public/sitemap.xml).
 */
const SITE = 'https://sgtcastanheira.github.io/harmonia-em-movimento/';

/**
 * A cada troca de página, mantém o título, a descrição, o link canônico e os dados de compartilhamento
 * coerentes com a página aberta. Cada rota informa `title`, `data.caminho` e `data.descricao`.
 */
export function provideSeo() {
  return provideAppInitializer(() => {
    const router = inject(Router);
    const meta = inject(Meta);
    const title = inject(Title);
    const doc = inject(DOCUMENT);
    router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(() => {
      let rota = router.routerState.snapshot.root;
      while (rota.firstChild) rota = rota.firstChild;
      const url = SITE + ((rota.data['caminho'] as string | undefined) ?? '');
      const descricao = rota.data['descricao'] as string | undefined;
      doc.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
      meta.updateTag({ property: 'og:url', content: url });
      meta.updateTag({ property: 'og:title', content: rota.title ?? title.getTitle() });
      if (descricao) {
        meta.updateTag({ name: 'description', content: descricao });
        meta.updateTag({ property: 'og:description', content: descricao });
      }
    });
  });
}
