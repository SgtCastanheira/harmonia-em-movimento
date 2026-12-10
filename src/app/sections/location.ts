import { Component, computed, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC, HOURS, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

type Slot = [number, number];
const pad = (n: number) => String(n).padStart(2, '0');
const fmtSlots = (s: Slot[]) => (s.length ? s.map(([a, b]) => `${pad(a)}h às ${pad(b)}h`).join(' · ') : 'Fechado');
const DAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

@Component({
  selector: 'hm-location',
  imports: [HmIcon, MatButtonModule, MatIconModule],
  template: `
    <section id="localizacao" class="section mint">
      <div class="wrap loc-grid">
        <div class="loc-info">
          <span class="eyebrow">Onde Estamos</span><h2>Visite a Harmonia <em>em Movimento</em></h2><hr class="rule">

          <div class="contact-list">
            <a class="contact" [href]="c.mapsUrl" target="_blank" rel="noopener">
              <span class="ibadge"><hm-icon name="maps" /></span>
              <span class="contact-text"><strong>Endereço</strong>
                <span>{{ c.address.line1 }}<br>{{ c.address.line2 }} · CEP {{ c.address.cep }}</span>
                <em>{{ c.address.reference }}</em><span class="sr-only">Abre o Google Maps em outra aba</span></span>
              <mat-icon class="go" aria-hidden="true">open_in_new</mat-icon>
            </a>
          </div>

          <div class="hours" aria-label="Horário de funcionamento">
            <div class="hours-head"><h3>Horário de Funcionamento</h3></div>
            <p class="status-line" [class.open]="status().open" aria-live="polite"><span class="dot"></span><strong>{{ status().open ? 'Aberto Agora' : 'Fechado Agora' }}</strong> · {{ status().text }}</p>
            <ul>
              @for (g of groups; track g.label) {
                <li [class.today]="g.today"><span>{{ g.label }}</span><span>{{ g.time }}</span></li>
              }
            </ul>
          </div>
          <a mat-flat-button class="hm-btn" [href]="route" target="_blank" rel="noopener"><hm-icon matButtonIcon name="maps" />Como Chegar</a>
        </div>
        <iframe class="map" title="Mapa da Harmonia em Movimento" loading="lazy" [src]="map"></iframe>
      </div>
    </section>`,
})
export class Location {
  c = CLINIC;
  wa = whatsappLink();
  route = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(CLINIC.mapsQuery);
  map = inject(DomSanitizer).bypassSecurityTrustResourceUrl('https://www.google.com/maps?q=' + encodeURIComponent(CLINIC.mapsQuery) + '&output=embed');

  /** Agrupa dias consecutivos com o mesmo horário (Segunda a Sexta, Sábado, Domingo). */
  groups = (() => {
    const today = new Date().getDay();
    const out: { label: string; time: string; today: boolean; key: string }[] = [];
    for (const h of HOURS) {
      const key = JSON.stringify(h.slots), last = out[out.length - 1];
      if (last && last.key === key) { last.label = last.label.split(' a ')[0] + ' a ' + h.label.replace('-feira', ''); last.today ||= h.day === today; }
      else out.push({ label: h.label.replace('-feira', ''), time: fmtSlots(h.slots), today: h.day === today, key });
    }
    return out.map(g => ({ ...g, label: /\ba\b/.test(g.label) ? g.label : g.label }));
  })();

  status = computed(() => {
    const now = new Date(), t = now.getHours() + now.getMinutes() / 60;
    const slotsOf = (d: number) => HOURS.find(h => h.day === d)?.slots ?? [];
    const cur = slotsOf(now.getDay()).find(([a, b]) => t >= a && t < b);
    if (cur) return { open: true, text: `fecha às ${pad(cur[1])}h` };
    const later = slotsOf(now.getDay()).find(([a]) => a > t);
    if (later) return { open: false, text: `abre hoje às ${pad(later[0])}h` };
    for (let i = 1; i <= 7; i++) {
      const d = (now.getDay() + i) % 7, s = slotsOf(d);
      if (s.length) return { open: false, text: `abre ${i === 1 ? 'amanhã' : DAYS[d]} às ${pad(s[0][0])}h` };
    }
    return { open: false, text: 'consulte a equipe' };
  });
}
