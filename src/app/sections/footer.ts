import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC, NAV, whatsappLink } from '../data/clinic';

import { HmIcon } from './icon';
import { InstallButton } from './install';

@Component({
  selector: 'hm-cta-footer',
  imports: [InstallButton, HmIcon, MatButtonModule, MatIconModule, RouterLink],
  template: `
    <section id="agendar" class="section cta" aria-labelledby="agendar-titulo">
      <div class="wrap">
        <h2 id="agendar-titulo">Pronto para Começar <em>o Seu Cuidado?</em></h2>
        <p class="lead">O agendamento é confirmado pela equipe durante a conversa.</p>
        <div class="btn-row center"><a class="wa-cta light" [href]="wa" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>Agendar pelo WhatsApp</span></a></div>
      </div>
    </section>
    <footer class="footer">
      <div class="wrap foot-grid">
        <div><h3>{{ c.name }}</h3><p>{{ c.legalName }}<br>CNPJ {{ c.cnpj }}<br>Registro no CREFITO-9: {{ c.crefito }}</p></div>
        <nav aria-label="Rodapé"><h3>Navegação</h3>@for (n of nav; track n.label) { <a [routerLink]="n.route" [fragment]="n.fragment">{{ n.label }}</a> }</nav>
        <div><h3>Contato</h3><a class="foot-link" [href]="c.mapsUrl" target="_blank" rel="noopener"><hm-icon name="maps" /><span>{{ c.address.line1 }}<br>{{ c.address.line2 }}</span></a><a class="foot-link" [href]="wa" target="_blank" rel="noopener"><hm-icon name="whatsapp" />{{ c.phone }}</a><a class="foot-link" [href]="c.instagram" target="_blank" rel="noopener"><hm-icon name="instagram" />{{ c.instagramUser }}</a><hm-install-btn /></div>
      </div>
      <div class="wrap foot-end"><span>{{ c.slogan }}</span><span>© 2026 {{ c.name }}</span></div>
      <a class="fab" [href]="wa" target="_blank" rel="noopener" aria-label="Falar pelo WhatsApp"><hm-icon name="whatsapp" /></a>
    </footer>`,
})
export class CtaFooter { c = CLINIC; nav = NAV; wa = whatsappLink(); }
