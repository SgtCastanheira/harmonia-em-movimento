import { Component } from '@angular/core';
import { PARTNER_LOGOS } from '../data/clinic';

@Component({
  selector: 'hm-partners',
  imports: [],
  template: `
    <div id="convenios" class="partners">
      <div class="wrap pt-head"><span class="eyebrow">Benefícios</span><h3>Convênios e Parcerias</h3></div>
      <div class="marquee" role="region" aria-label="Convênios e parcerias">
        <div class="marquee-track">
          @for (copy of [0, 1]; track copy) {
            <ul class="marquee-set" [attr.aria-hidden]="copy === 1 ? 'true' : null">
              @for (p of logos; track p.name) {
                <li class="plogo" [title]="p.name">
                  @if (p.logo) { <img [src]="p.logo" [alt]="copy === 0 ? p.name : ''" draggable="false"> }
                  @else { <span class="wordmark">{{ p.name }}</span> }
                </li>
              }
            </ul>
          }
        </div>
      </div>
      <p class="wrap partners-note">Para usar o seu benefício, informe a parceria na conversa de agendamento.</p>
    </div>`,
})
export class Partners {
  logos = PARTNER_LOGOS;
}
