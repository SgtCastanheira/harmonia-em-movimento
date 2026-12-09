import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC, STEPS, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

@Component({
  selector: 'hm-steps',
  imports: [MatIconModule, MatButtonModule, HmIcon],
  template: `
    <section id="primeiro-atendimento" class="section mint">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow">Passo a Passo</span><h2>Como Funciona o <em>Primeiro Atendimento</em></h2><hr class="rule"></div></div>
        <div class="fa">
          <div>
            <ol class="tl">
              @for (s of steps; track s.title; let i = $index) {
                <li><span class="dot">{{ i + 1 }}</span><div class="tl-body"><h3><mat-icon aria-hidden="true">{{ s.icon }}</mat-icon>{{ s.title }}</h3><p>{{ s.text }}</p></div></li>
              }
            </ol>
            <div class="fa-cta">
              <a class="wa-cta" [href]="wa" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>Começar pelo WhatsApp</span></a>
              <small>Resposta em horário comercial</small>
            </div>
          </div>
          <div class="chat" aria-hidden="true">
            <div class="chat-top"><img src="assets/logo-hm.jpg" alt=""><div><strong>{{ c.name }}</strong><small>online</small></div></div>
            <div class="chat-body">
              <p class="bub me">Olá! Quero saber mais sobre o Pilates 😊</p>
              <p class="bub them">Oi! Que bom ter você aqui 💚 Qual é o seu objetivo?</p>
              <p class="bub me">Aliviar dores nas costas</p>
              <p class="bub them">Temos horários esta semana. Vamos agendar sua avaliação?</p>
            </div>
          </div>
        </div>
      </div>
    </section>`,
})
export class Steps { steps = STEPS; c = CLINIC; wa = whatsappLink(); }
