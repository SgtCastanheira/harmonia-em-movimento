import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { FAQ, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';
import { Partners } from './partners';

@Component({
  selector: 'hm-faq',
  imports: [MatExpansionModule, MatIconModule, HmIcon, Partners],
  template: `
    <section id="duvidas" class="section mint">
      <div class="wrap faq-grid">
        <div class="faq-side">
          <span class="eyebrow">Tire Suas Dúvidas</span>
          <h2>Dúvidas <em>Frequentes</em></h2><hr class="rule">
          <p class="lead">Reunimos as perguntas mais comuns sobre agendamento, Pilates e convênios.</p>
        </div>
        <mat-accordion class="faq-list" displayMode="flat">
          @for (f of faq; track f.q) {
            <mat-expansion-panel class="faq-item"><mat-expansion-panel-header><mat-panel-title>{{ f.q }}</mat-panel-title></mat-expansion-panel-header><p>{{ f.a }}</p></mat-expansion-panel>
          }
        </mat-accordion>
        <div class="faq-help">
          <span class="ibadge xl"><hm-icon name="support" /></span>
          <div><strong>Não Encontrou o que Procurava?</strong><span>Nossa equipe responde pelo WhatsApp.</span></div>
          <a class="wa-cta" [href]="wa" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>Falar com a Equipe</span></a>
        </div>
      </div>
      <hm-partners />
    </section>`,
})
export class Faq { faq = FAQ; wa = whatsappLink('Olá! Tenho uma dúvida sobre a Harmonia em Movimento.'); }
