import { Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { GOALS, SERVICES, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

@Component({
  selector: 'hm-guide',
  imports: [MatIconModule, HmIcon],
  template: `
    <section id="guia" class="section tight">
      <div class="wrap guide">
        <div>
          <span class="eyebrow">Orientação Rápida</span>
          <h2>Qual Atendimento <em>Combina com Você?</em></h2>
          <hr class="rule">
          <p class="lead">Escolha o que mais se parece com a sua necessidade. É uma orientação inicial: a avaliação com o profissional define o melhor caminho.</p>
        </div>
        <div class="card">
          <div class="goals" role="group" aria-label="Objetivo">
            @for (g of goals; track g.label; let i = $index) {
              <button type="button" class="goal" [class.on]="selected() === g.label" [attr.aria-expanded]="selected() === g.label"
                [style.--ot]="i * 10" (click)="toggle(g.label)">
                <span class="ibadge"><mat-icon aria-hidden="true">{{ g.icon }}</mat-icon></span>
                <span class="goal-text"><strong>{{ g.label }}</strong><small>{{ g.sub }}</small></span>
                <mat-icon class="chev" aria-hidden="true">expand_more</mat-icon>
              </button>
              @if (selected() === g.label && result(); as r) {
                <div class="result" [style.--o1]="i * 10 + 5" [style.--o2]="(i - (i % 2) + 1) * 10 + 5" aria-live="polite">
                  <span class="ibadge solid"><mat-icon aria-hidden="true">{{ r.icon }}</mat-icon></span>
                  <div>
                    <span class="tag">Sugestão</span>
                    <h3>{{ r.name }}</h3>
                    <p>{{ r.goal.hint }}</p>
                    <a class="wa-cta" [href]="r.link" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>Falar sobre {{ r.name }}</span></a>
                  </div>
                </div>
              }
            }
          </div>
        </div>
      </div>
    </section>`,
})
export class Guide {
  goals = GOALS;
  selected = signal<string | null>(null);
  toggle(l: string) { this.selected.update(c => (c === l ? null : l)); }
  result = computed(() => {
    const goal = GOALS.find(g => g.label === this.selected());
    if (!goal) return null;
    const svc = SERVICES.find(s => s.id === goal.serviceId);
    const name = svc?.name ?? 'Orientação da equipe';
    const msg = svc
      ? `Olá! Meu objetivo é: ${goal.label.toLowerCase()}. Gostaria de saber mais sobre ${svc.name}.`
      : 'Olá! Ainda não sei qual atendimento procurar. Pode me orientar?';
    return { goal, name, icon: svc?.icon ?? 'forum', link: whatsappLink(msg) };
  });
}
