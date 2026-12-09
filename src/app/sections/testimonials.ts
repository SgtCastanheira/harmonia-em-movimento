import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TESTIMONIALS } from '../data/clinic';

@Component({
  selector: 'hm-testimonials',
  imports: [MatIconModule],
  template: `
    <section id="depoimentos" class="section">
      <div class="wrap">
        <div class="head"><div><h2>Quem cuida <em>com a gente</em></h2><hr class="rule"></div>
          <p class="lead"><span class="badge">Conteúdo de exemplo</span> Substituir por depoimentos reais, com autorização de cada pessoa.</p></div>
        <div class="grid g3">
          @for (t of items; track $index) {
            <figure class="card quote"><mat-icon aria-hidden="true">format_quote</mat-icon><blockquote>{{ t.text }}</blockquote><figcaption><strong>{{ t.name }}</strong> · {{ t.role }}</figcaption></figure>
          }
        </div>
      </div>
    </section>`,
})
export class Testimonials { items = TESTIMONIALS; }
