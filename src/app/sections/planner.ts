import { Component, Injectable, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MODALITIES, ModId, PROFILES, planMessage, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

type Step = 'mod' | 'prof' | 'freq' | 'fim';

/** Um plano pronto escolhido na lista: o assistente abre direto no resumo. */
@Injectable({ providedIn: 'root' })
export class PlanPreset { pick = signal<{ mod: ModId; prof: string; freq: number; n: number } | null>(null); n = 0;
  choose(mod: ModId, prof: string, freq: number) { this.pick.set({ mod, prof, freq, n: ++this.n }); } }


/** Para quem cada modalidade costuma ser indicada. */
const FOR: Record<ModId, string> = {
  classico: 'Atletas · Adultos · Idosos',
  clinico: 'Atletas · Gestantes · Adultos · Idosos',
  mat: 'Gestantes · Adultos',
  kids: 'Crianças',
};

/** Monte Seu Plano: modalidade, perfil e frequência numa única conversa, até o WhatsApp. */
@Component({
  selector: 'hm-planner',
  imports: [RouterLink, MatIconModule, HmIcon],
  template: `
    <article class="pw" aria-live="polite">
      <div class="pw-photo">
        <img src="images/pilates-instrutor.jpg" alt="" [class.on]="!mod()" style="object-position: 50% 30%">
        @for (m of modList; track m.id) {
          <img [src]="m.image" [alt]="m.name" [style.object-position]="m.pos" [class.on]="mod() === m.id">
        }
        <div class="pw-bars" role="group" aria-label="Etapas">
          @for (s of order(); track s; let i = $index) {
            <button type="button" class="sbar" [class.done]="i < idx()" [class.now]="i === idx()" [disabled]="i > maxIdx()" [attr.aria-label]="label(s)" [attr.aria-current]="i === idx() ? 'step' : null" (click)="idx.set(i)"></button>
          }
        </div>
        <span class="pr-cap"><small>{{ mod() ? 'Seu plano' : 'Monte Seu Plano' }}</small><strong>{{ mod() ? cur().name : 'Pilates na HM' }}</strong></span>
      </div>

      <div class="pw-body">
        <div class="pw-head">
          <span class="pw-count">Etapa {{ idx() + 1 }} de {{ order().length }}</span>
          @if (idx() > 0) { <button type="button" class="pw-back" (click)="idx.set(idx() - 1)"><mat-icon aria-hidden="true">arrow_back</mat-icon>Voltar</button> }
        </div>

        @switch (step()) {
          @case ('mod') {
            <div class="pw-step">
              <h3>Qual Modalidade Combina com Você?</h3>
              <div class="pw-mods">
                @for (m of modList; track m.id) {
                  <button type="button" class="pw-mod" [class.on]="mod() === m.id" (click)="pickMod(m.id)">
                    <img [src]="m.image" alt="" [style.object-position]="m.pos">
                    <span><strong>{{ m.name }}</strong><small>{{ m.ideal }}</small><em>{{ for_[m.id] }}</em></span>
                  </button>
                }
              </div>
            </div>
          }
          @case ('prof') {
            <div class="pw-step">
              <h3>Quem Vai Praticar?</h3>
              <div class="pw-opts c2">
                @for (p of profs(); track p.id) {
                  <button type="button" class="pw-opt" [class.on]="prof().id === p.id" (click)="pickProf(p.id)">
                    <mat-icon aria-hidden="true">{{ p.icon }}</mat-icon><strong>{{ p.id.startsWith('familia') ? 'Família' : p.label }}</strong><small>{{ p.sub }}</small>
                  </button>
                }
              </div>
            </div>
          }
          @case ('freq') {
            <div class="pw-step">
              <h3>Quantas Vezes por Semana?</h3>
              <div class="pw-opts sm" [style.--n]="freqs().length">
                @for (f of freqs(); track f) {
                  <button type="button" class="pw-opt" [class.on]="freq() === f" (click)="pickFreq(f)"><strong>{{ f }}×</strong><small>por semana</small></button>
                }
              </div>
              <p class="note">Na dúvida, escolha a que cabe na sua rotina. A equipe orienta a frequência ideal na conversa.</p>
            </div>
          }
          @default {
            <div class="pw-step">
              <h3>Seu Plano Está Pronto</h3>
              <dl class="pw-sum">
                <div><dt>Modalidade</dt><dd>{{ cur().name }}<button type="button" aria-label="Alterar modalidade" (click)="idx.set(order().indexOf('mod'))">Alterar</button></dd></div>
                <div><dt>Perfil</dt><dd>{{ who() }}@if (order().includes('prof')) { <button type="button" aria-label="Alterar perfil" (click)="edit('prof')">Alterar</button> }</dd></div>
                <div><dt>Frequência</dt><dd>{{ freq() }}× por semana@if (order().includes('freq')) { <button type="button" aria-label="Alterar frequência" (click)="edit('freq')">Alterar</button> }</dd></div>
              </dl>
              <div class="pr-cta">
                <a class="wa-cta" [href]="link()" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>Consultar Valores e Horários</span></a>
                @if (plansLink()) { <a class="pr-more" routerLink="/planos-pilates">Planos<mat-icon aria-hidden="true">arrow_forward</mat-icon></a> }
              </div>
              <p class="note">Valores e horários são informados pela equipe na conversa. Sem compromisso.</p>
            </div>
          }
        }
      </div>
    </article>`,
})
export class Planner {
  plansLink = input(true);
  private preset = inject(PlanPreset);
  constructor() {
    effect(() => { const p = this.preset.pick(); if (p) untracked(() => this.apply(p)); });
  }
  private apply(p: { mod: ModId; prof: string; freq: number }) {
    this.mod.set(p.mod); this.prof.set(PROFILES.find(x => x.id === p.prof)!); this.freq.set(p.freq);
    const last = this.order().length - 1; this.idx.set(last); this.maxIdx.set(last);
  }
  modList = Object.values(MODALITIES);
  for_ = FOR;
  mod = signal<ModId | null>(null);
  prof = signal(PROFILES[0]);
  freq = signal(1);
  idx = signal(0);
  maxIdx = signal(0);

  cur = computed(() => MODALITIES[this.mod() ?? 'classico']);
  profs = computed(() => PROFILES.filter(p => p.plans.some(x => x.mod === this.mod())));
  freqs = computed(() => this.prof().plans.find(x => x.mod === this.mod())?.freqs ?? [1, 2, 3]);
  order = computed<Step[]>(() => {
    if (!this.mod()) return ['mod', 'prof', 'freq', 'fim'];
    const o: Step[] = ['mod'];
    if (this.profs().length > 1) o.push('prof');
    if (this.freqs().length > 1) o.push('freq');
    o.push('fim');
    return o;
  });
  step = computed(() => this.order()[Math.min(this.idx(), this.order().length - 1)]);
  who = computed(() => { const p = this.prof(); return p.id.startsWith('familia') ? `Família · ${p.sub}` : `${p.label} · ${p.sub}`; });
  link = computed(() => whatsappLink(planMessage(this.prof(), this.mod() ?? 'classico', this.freq())));

  label(s: Step) { return ({ mod: 'Modalidade', prof: 'Perfil', freq: 'Frequência', fim: 'Resumo' })[s]; }

  /** Avança sozinho depois de um instante, para a escolha aparecer marcada antes de a etapa mudar. */
  private go(delay = 280) {
    setTimeout(() => {
      const last = this.order().length - 1;
      const next = this.maxIdx() >= last ? last : Math.min(this.idx() + 1, last);
      this.idx.set(next); this.maxIdx.update(m => Math.max(m, next));
    }, delay);
  }
  pickMod(id: ModId) {
    this.mod.set(id);
    if (!this.profs().some(p => p.id === this.prof().id)) this.prof.set(this.profs()[0]);
    if (!this.freqs().includes(this.freq())) this.freq.set(this.freqs()[0]);
    this.go();
  }
  pickProf(id: string) {
    this.prof.set(PROFILES.find(p => p.id === id)!);
    if (!this.freqs().includes(this.freq())) this.freq.set(this.freqs()[0]);
    this.go();
  }
  pickFreq(f: number) { this.freq.set(f); this.go(); }
  edit(s: Step) { const i = this.order().indexOf(s); this.idx.set(i >= 0 ? i : 0); }
}
