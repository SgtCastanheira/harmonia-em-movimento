import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC, whatsappLink } from '../data/clinic';


@Component({
  selector: 'hm-hero',
  imports: [MatIconModule],
  template: `
    <section id="inicio" class="wrap hero">
      <div class="hero-card">
        <div class="hero-text">
          <span class="eyebrow">Clínica Multidisciplinar em Cuiabá</span>
          <h1>Saúde que Inspira <em>Movimento.</em></h1>
          <p class="lead">Pilates, fisioterapia, psicologia e massoterapia com atenção à sua rotina e ao seu momento de vida.</p>
          <ul class="facts">
            @for (f of facts; track f.t) { <li><mat-icon aria-hidden="true">{{ f.i }}</mat-icon><span><strong>{{ f.t }}</strong>{{ f.s }}</span></li> }
          </ul>
        </div>
        <div class="hero-art"><img src="images/ig-cadillac.jpg" alt="Atendimento de Pilates no estúdio da Harmonia em Movimento" width="240" height="240"></div>
      </div>
    </section>`,
})
export class Hero {
  c = CLINIC; wa = whatsappLink();
  facts = [
    { i: 'place', t: 'CPA IV, Cuiabá', s: 'Rua Jaburu, Qd. 33' },
    { i: 'verified', t: 'CREFITO-9', s: CLINIC.crefito },
    { i: 'diversity_1', t: '4 Especialidades', s: 'em um só lugar' },
    { i: 'handshake', t: 'Convênios', s: 'e parcerias' },
  ];
}
