import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { Header } from '../sections/header';
import { CtaFooter } from '../sections/footer';
import { Planner, PlanPreset } from '../sections/planner';
import { MODALITIES, PROFILES, READY_PLANS, whatsappLink } from '../data/clinic';

@Component({
  selector: 'hm-planos',
  imports: [RouterLink, MatExpansionModule, MatIconModule, Header, CtaFooter, Planner],
  template: `
    <a class="skip" routerLink="." fragment="conteudo">Pular para o conteúdo</a><hm-header />
    <main id="conteudo" tabindex="-1">
      <section class="plans-hero">
        <div class="wrap ph-grid">
          <div>
            <a routerLink="/" class="back-link"><mat-icon aria-hidden="true">arrow_back</mat-icon>Voltar à página inicial</a>
            <span class="eyebrow">Pilates na HM</span>
            <h1>Planos de <em>Pilates</em></h1><hr class="rule">
            <p class="lead">Escolha quem vai praticar, a modalidade e a frequência. Em poucos cliques você chama a equipe pelo WhatsApp com o plano já escolhido, e nós informamos valores e horários.</p>
            <div class="btn-row">
              <a class="solid-btn dark-on-mint" routerLink="." fragment="montar" (click)="tab.set('montar')">Montar Meu Plano<mat-icon aria-hidden="true">arrow_downward</mat-icon></a>
              <a class="line-btn on-mint" routerLink="." fragment="montar" (click)="tab.set('prontos')">Planos Prontos</a>
            </div>
          </div>
          <img class="ph-img" src="images/estudio.jpg" alt="Estúdio de Pilates da Harmonia em Movimento">
        </div>
      </section>

      <section id="montar" class="section mint">
        <div class="wrap">
          <div class="head"><div><span class="eyebrow">Escolha Seu Plano</span><h2>Plano Pronto <em>ou Sob Medida</em></h2><hr class="rule"></div>
            <p class="lead">Escolha um dos planos prontos ou monte o seu. No final, um só botão leva você ao WhatsApp com tudo preenchido.</p></div>

          <div class="tabs2" role="tablist" aria-label="Tipo de plano">
            <button type="button" role="tab" [class.on]="tab() === 'prontos'" [attr.aria-selected]="tab() === 'prontos'" (click)="tab.set('prontos')"><mat-icon aria-hidden="true">auto_awesome</mat-icon>Planos Prontos</button>
            <button type="button" role="tab" [class.on]="tab() === 'montar'" [attr.aria-selected]="tab() === 'montar'" (click)="tab.set('montar')"><mat-icon aria-hidden="true">tune</mat-icon>Monte o Seu</button>
          </div>

          @if (tab() === 'prontos') {
            <div class="ready">
              @for (r of ready; track r.title) {
                <article class="rp">
                  <img [src]="r.image ?? modalities[r.mod].image" alt="" [style.object-position]="r.pos ?? modalities[r.mod].pos">
                  <div class="rp-body">
                    <h3>{{ r.title }}</h3>
                    <p class="rp-tags"><span>{{ modalities[r.mod].name }}</span><span>{{ label(r.prof) }}</span><span>{{ r.freq }}× por semana</span></p>
                    <p class="rp-note">{{ r.note }}</p>
                    <button type="button" class="pr-more" (click)="pick(r)">Escolher Este Plano<mat-icon aria-hidden="true">arrow_forward</mat-icon></button>
                  </div>
                </article>
              }
            </div>
          } @else {
            <hm-planner [plansLink]="false" />
          }
        </div>
      </section>

      <section class="section mint">
        <div class="wrap head">
          <div><span class="eyebrow">Fique por Dentro</span><h2>Informações Importantes</h2><hr class="rule">
            <p class="lead">Ficou com dúvida sobre qual plano escolher? <a [href]="help" target="_blank" rel="noopener">Fale com a equipe</a>.</p></div>
          <mat-accordion>
            @for (f of info; track f.q) {
              <mat-expansion-panel><mat-expansion-panel-header><mat-panel-title>{{ f.q }}</mat-panel-title></mat-expansion-panel-header><p>{{ f.a }}</p></mat-expansion-panel>
            }
          </mat-accordion>
        </div>
        <div class="wrap"><p class="note">Usa convênio ou plataforma de bem-estar? <a routerLink="/" fragment="convenios">Consulte os Benefícios e Condições</a>.</p></div>
      </section>
    </main>
    <hm-cta-footer />`,
})
export class Planos {
  modalities = MODALITIES; ready = READY_PLANS;
  private preset = inject(PlanPreset);
  tab = signal<'prontos' | 'montar'>('prontos');
  help = whatsappLink('Olá! Gostaria de ajuda para escolher o plano de Pilates ideal.');
  label(id: string) { const p = PROFILES.find(x => x.id === id)!; return id.startsWith('familia') ? `Família ${p.sub.split(' ')[0]}` : p.label; }
  pick(r: { mod: any; prof: string; freq: number }) { this.preset.choose(r.mod, r.prof, r.freq); this.tab.set('montar'); }

  info = [
    { q: 'Posso Repor uma Aula?', a: 'Avise com pelo menos 2 horas de antecedência. A reposição deve ocorrer dentro do período vigente, em outro horário, conforme a disponibilidade da clínica.' },
    { q: 'E Se a Aula Cair em um Feriado?', a: 'A equipe combina com você a reposição da aula que cair em feriado.' },
    { q: 'E Se Eu Precisar Me Afastar por Motivo de Saúde?', a: 'Converse com a equipe da HM para que ela avalie seu caso e oriente sobre o plano.' },
  ];
}
