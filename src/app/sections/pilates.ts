import { Component } from '@angular/core';
import { Planner } from './planner';

@Component({
  selector: 'hm-pilates',
  imports: [Planner],
  template: `
    <section id="pilates" class="section dark pil-section">
      <div class="pil-bg" aria-hidden="true">
        <img src="images/estudio.jpg" alt=""><img src="images/pilates-completo.jpg" alt=""><img src="images/hero.jpg" alt="">
        <span class="pil-veil"></span>
      </div>
      <div class="wrap pr">
        <div class="pr-intro">
          <div><span class="eyebrow">Pilates na HM</span><h2>Pilates para <em>Sua Rotina.</em></h2><hr class="rule"></div>
          <p class="lead">Atendemos crianças, atletas, gestantes, adultos e idosos. Escolha a modalidade, o perfil e a frequência e fale com a equipe com o plano já montado.</p>
        </div>
        <hm-planner />
      </div>
    </section>`,
})
export class Pilates {}
