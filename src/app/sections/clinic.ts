import { Component, ElementRef, afterNextRender, inject } from '@angular/core';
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
      <div class="wrap">
        <div class="ceos">
          @for (m of ceos; track m.id) {
            <figure class="diretor">
              <div class="partner-photo">
                @if (m.foto) {
                  <img [src]="'images/equipe/' + m.id + '-pb.webp'" [alt]="m.name" width="720" height="960">
                  <img class="cor" [src]="'images/equipe/' + m.id + '-cor.webp'" alt="" width="720" height="960">
                } @else {
                  <mat-icon aria-hidden="true">person</mat-icon>
                }
              </div>
              <figcaption>
                <span class="partner-name">{{ m.name }}</span>
                <span class="partner-role">{{ m.role }}@if (m.reg) {<i aria-hidden="true">|</i>{{ m.reg }}}</span>
              </figcaption>
            </figure>
          }
        </div>
        <div class="crew-divider" aria-hidden="true"><img src="assets/monograma-hm.png" alt="" width="84" height="73"></div>
        <ul class="crew" aria-label="Equipe">
          @for (m of crew; track m.id) {
            <li class="crew-item">
              <div class="crew-photo">
                <img [src]="'images/equipe/' + m.id + '-pb.webp'" [alt]="m.name" width="720" height="960" loading="lazy">
                <img class="cor" [src]="'images/equipe/' + m.id + '-cor.webp'" alt="" width="720" height="960" loading="lazy">
              </div>
              <span class="crew-name">{{ m.name }}</span>
              @if (m.role) { <span class="crew-role">{{ m.role }}</span> }
            </li>
          }
        </ul>
      </div>
      <hm-gallery />
    </section>`,
})
export class Clinic {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      // Sem mouse não há hover: a foto ganha cor ao passar pela faixa central da tela e ao toque.
      if (!matchMedia('(hover: none)').matches) return;
      const itens = this.el.nativeElement.querySelectorAll<HTMLElement>('.diretor, .crew-item');
      const io = new IntersectionObserver(
        es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)),
        { rootMargin: '-38% 0px -38% 0px' },
      );
      itens.forEach(i => {
        io.observe(i);
        i.addEventListener('click', () => i.classList.toggle('on'));
      });
    });
  }

  /** Direção da clínica. O cargo da Beatriz ainda precisa ser confirmado com ela. */
  readonly ceos = [
    { id: 'leticia', name: 'Dra. Letícia Felix Alvarenga Ferreira', role: 'Diretora Geral e Responsável Técnica', reg: 'CREFITO-9 nº 397417-F', foto: true },
    { id: 'beatriz', name: 'Dra. Beatriz Felix', role: 'Diretora Auxiliar', reg: '', foto: true },
  ];
  readonly crew = [
    { id: 'camila', name: 'Dra. Camila', role: 'Fisioterapeuta' },
    { id: 'dorothy', name: 'Dra. Dorothy Santos', role: 'Fisioterapeuta' },
    { id: 'mylleynny', name: 'Dra. Mylleynny', role: 'Psicóloga' },
    { id: 'priscila', name: 'Dra. Priscila Fantinny', role: 'Estagiária de Fisioterapia' },
  ];
}
