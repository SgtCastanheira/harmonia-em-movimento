import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC } from '../data/clinic';

@Component({
  selector: 'hm-trust',
  imports: [MatIconModule],
  template: `
    <section class="wrap trust" aria-label="Destaques da clínica">
      @for (i of items; track i.label) {
        <div class="trust-item"><span class="ibadge"><mat-icon aria-hidden="true">{{ i.icon }}</mat-icon></span><div><strong>{{ i.title }}</strong><span>{{ i.label }}</span></div></div>
      }
    </section>`,
})
export class Trust {
  items = [
    { icon: 'verified', title: 'Registro CREFITO-9', label: CLINIC.crefito },
    { icon: 'diversity_1', title: '4 Especialidades', label: 'em um só lugar' },
    { icon: 'self_improvement', title: '4 Modalidades', label: 'de Pilates para todas as idades' },
    { icon: 'handshake', title: 'Convênios e Parcerias', label: 'consulte seu benefício' },
  ];
}
