import { Component, ElementRef, OnDestroy, AfterViewInit, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SERVICES, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

/** Sentido do giro: -1 = sempre da direita para a esquerda; 1 inverte. */
const DIR = -1;

@Component({
  selector: 'hm-services',
  imports: [MatIconModule, HmIcon],
  template: `
    <section id="especialidades" class="section mint">
      <div class="wrap">
        <div class="head">
          <div><span class="eyebrow">Nossos Serviços</span><h2>Nossas Especialidades</h2><hr class="rule"></div>
          <p class="lead">Passe o mouse (ou toque) em uma especialidade para conhecer o atendimento e falar direto com a equipe pelo WhatsApp.</p>
        </div>
        <div #track class="grid g4 flip-grid" (pointerdown)="hold()" (pointerup)="release()" (pointercancel)="release()" (touchstart)="hold()" (touchend)="release()" (scroll)="onScroll()">
          @for (s of services; track s.id) {
            <article class="flip" [class.flipped]="flipped()[s.id]" [id]="'esp-' + s.id"
              (pointerenter)="mouse($event, s.id, true)" (pointerleave)="mouse($event, s.id, false)"
              (focusin)="focus($event, s.id, true)" (focusout)="focus($event, s.id, false)">
              <div class="flip-in" [style.transform]="'rotateY(' + angle()[s.id] + 'deg)'">
                <button type="button" class="face front" (click)="tap(s.id, $event)" [attr.aria-label]="s.name + ': ver detalhes'" [attr.aria-expanded]="!!flipped()[s.id]">
                  <img [src]="s.image" alt="" [style.--pos]="s.pos">
                  <span class="shade"></span>
                  <span class="front-text">
                    <span class="tag">{{ s.tag }}</span>
                    <strong>{{ s.name }}</strong>
                    <span class="hint"><mat-icon aria-hidden="true">touch_app</mat-icon>Passe o Mouse ou Toque</span>
                  </span>
                </button>
                <div class="face rear">
                  <span class="tag">{{ s.tag }}</span>
                  <h3>{{ s.name }}</h3>
                  <p>{{ s.summary }}</p>
                  <ul>@for (d of s.details; track d) { <li>{{ d }}</li> }</ul>
                  <a class="wa-cta" [href]="wa(s.message)" target="_blank" rel="noopener">
                    <hm-icon name="whatsapp" /><span>Falar sobre {{ s.name }}</span>
                  </a>
                  <button type="button" class="flip-back" (click)="back(s.id)">Voltar</button>
                </div>
              </div>
            </article>
          }
        </div>
      </div>
    </section>`,
})
export class Services implements AfterViewInit, OnDestroy {
  track = viewChild.required<ElementRef<HTMLElement>>('track');
  private raf = 0; private paused = false; private dirn = 1; private resume = 0; private pos = 0; private self = false;
  ngAfterViewInit() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const step = () => {
      const el = this.track().nativeElement;
      const max = el.scrollWidth - el.clientWidth;
      const mobile = el.scrollWidth > el.clientWidth + 4;
      if (mobile && !this.paused && !Object.values(this.flipped()).some(Boolean)) {
        this.pos = Math.max(0, Math.min(max, this.pos + 0.35 * this.dirn));
        if (this.pos >= max) this.dirn = -1; else if (this.pos <= 0) this.dirn = 1;
        this.self = true; el.scrollLeft = this.pos;
      }
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  ngOnDestroy() { cancelAnimationFrame(this.raf); clearTimeout(this.resume); }
  hold() { this.paused = true; clearTimeout(this.resume); }
  release() { clearTimeout(this.resume); this.resume = window.setTimeout(() => { this.paused = false; }, 4000); }
  onScroll() { if (this.self) { this.self = false; return; } this.pos = this.track().nativeElement.scrollLeft; }
  services = SERVICES; wa = whatsappLink;
  angle = signal<Record<string, number>>({ fisioterapia: 0, pilates: 0, psicologia: 0, massoterapia: 0 });
  flipped = signal<Record<string, boolean>>({});

  /** Cada virada soma -180°, então o card gira sempre para o mesmo lado. */
  private turn(id: string, to: boolean) {
    if (!!this.flipped()[id] === to) return;
    this.flipped.update(f => ({ ...f, [id]: to }));
    this.angle.update(a => ({ ...a, [id]: a[id] + 180 * DIR }));
  }
  mouse(e: PointerEvent, id: string, on: boolean) { if (e.pointerType === 'mouse') this.turn(id, on); }
  focus(e: FocusEvent, id: string, on: boolean) {
    const box = e.currentTarget as HTMLElement;
    if (on) { if ((e.target as HTMLElement).matches(':focus-visible')) this.turn(id, true); }
    else if (!box.contains(e.relatedTarget as Node | null)) this.turn(id, false);
  }
  back(id: string) { this.turn(id, false); }
  /** Mouse vira ao passar por cima; toque (inclusive em notebook com tela sensível) vira ao tocar. */
  tap(id: string, e?: Event) {
    const type = (e as PointerEvent | undefined)?.pointerType;
    if (type === 'touch' || type === 'pen' || !matchMedia('(hover: hover)').matches) this.turn(id, !this.flipped()[id]);
  }
}
