import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Gallery } from './gallery';

@Component({
  selector: 'hm-clinic',
  imports: [MatIconModule, Gallery],
  template: `
    <section id="clinica" class="section">
      <div class="wrap head">
        <div><span class="eyebrow">Conheça a Harmonia</span><h2>Sua História Merece <em>um Olhar Completo.</em></h2><hr class="rule"></div>
        <div>
          <p class="lead">A Harmonia em Movimento reúne profissionais de diferentes áreas da saúde em uma proposta de cuidado multidisciplinar. Aqui, o atendimento começa pela escuta: entender sua rotina, suas necessidades e seus objetivos.</p>
          <ul class="checks">
            <li><mat-icon aria-hidden="true">check</mat-icon>Ambientes climatizados e acolhedores</li>
            <li><mat-icon aria-hidden="true">check</mat-icon>Estúdio completo de Pilates</li>
            <li><mat-icon aria-hidden="true">check</mat-icon>Salas reservadas para atendimentos</li>
            <li><mat-icon aria-hidden="true">check</mat-icon>Espaços para diferentes públicos</li>
          </ul>
        </div>
      </div>
      <div class="wrap grid g3 team">
        <article class="card person">
          <div class="avatar" aria-hidden="true"><mat-icon>person</mat-icon></div>
          <div><h3>Dra. Letícia Felix Alvarenga Ferreira</h3>
          <p><strong>Fisioterapeuta · CREFITO-9 nº 397417-F</strong></p>
          <p>Instrutora de Pilates. Diretora e responsável técnica da Harmonia em Movimento.</p></div>
        </article>
        <article class="card person soon">
          <div class="avatar" aria-hidden="true"><mat-icon>group_add</mat-icon></div>
          <div><h3>Demais Profissionais</h3><p>Espaço reservado para a equipe de psicologia, massoterapia e nutrição, com foto, nome e registro profissional.</p></div>
        </article>
      </div>
      <hm-gallery />
    </section>`,
})
export class Clinic {}
