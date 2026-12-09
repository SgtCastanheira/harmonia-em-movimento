import { Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CLINIC, IG_HIGHLIGHTS, IG_TILES } from '../data/clinic';
import { HmIcon } from './icon';

@Component({
  selector: 'hm-instagram',
  imports: [MatIconModule, HmIcon],
  template: `
    <section id="instagram" class="section">
      <div class="wrap ig">
        <div class="ig-text">
          <span class="eyebrow">Redes Sociais</span>
          <h2>Acompanhe a HM <em>no Instagram</em></h2><hr class="rule">
          <p class="lead">Veja o dia a dia da clínica, a equipe, os atendimentos e as novidades. Siga {{ c.instagramUser }} e fique por dentro.</p>
          <ul class="ig-points">
            <li><mat-icon aria-hidden="true">play_circle</mat-icon>Vídeos e reels do estúdio</li>
            <li><mat-icon aria-hidden="true">groups</mat-icon>Conheça a equipe</li>
            <li><mat-icon aria-hidden="true">event_available</mat-icon>Novidades e avisos de horários</li>
          </ul>
          <a class="solid-btn green" [href]="c.instagram" target="_blank" rel="noopener"><hm-icon name="instagram" />Seguir {{ c.instagramUser }}</a>
        </div>

        <a class="phone" [href]="c.instagram" target="_blank" rel="noopener" aria-label="Abrir o perfil @hmoviment no Instagram">
          <span class="phone-btn l" aria-hidden="true"></span><span class="phone-btn r" aria-hidden="true"></span>
          <span class="screen">
            <span class="ig-bar"><mat-icon aria-hidden="true">arrow_back</mat-icon><strong>{{ c.instagramUser.slice(1) }}</strong><mat-icon aria-hidden="true">more_horiz</mat-icon></span>
            <span class="ig-feed">
              <span class="ig-head">
                <span class="ig-avatar"><img src="assets/logo-hm.jpg" alt="" width="64" height="64"></span>
                <span class="ig-stat"><b>30</b>posts</span><span class="ig-stat"><b>434</b>seguidores</span><span class="ig-stat"><b>99</b>seguindo</span>
              </span>
              <span class="ig-bio">
                <b>Harmonia em Movimento</b>
                <span>Saúde, movimento e qualidade de vida</span>
                <span>Clínica Multidisciplinar · Cuidado integral para corpo e mente</span>
                <span class="ig-link">beacons.ai/hmoviment</span>
              </span>
              <span class="ig-actions"><span class="b on">Seguir</span><span class="b">Mensagem</span></span>
              <span class="ig-hl">
                @for (h of highlights.slice(0, 5); track h.label) {
                  <span><span class="c"><mat-icon aria-hidden="true">{{ h.icon }}</mat-icon></span>{{ h.label }}</span>
                }
              </span>
              <span class="ig-tabs"><mat-icon aria-hidden="true">grid_on</mat-icon><mat-icon aria-hidden="true">play_circle</mat-icon><mat-icon aria-hidden="true">person_pin</mat-icon></span>
              <span class="ig-grid">
                @for (t of tiles; track $index) {
                  <span class="tile-ig"><img [src]="t" alt="" loading="lazy">@if ($index % 4 === 1) { <mat-icon class="play" aria-hidden="true">play_arrow</mat-icon> }</span>
                }
              </span>
            </span>
            @if (video()) {
              <video class="ig-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true">
                <source src="videos/instagram.mp4" type="video/mp4" (error)="video.set(false)">
              </video>
            }
            <span class="ig-nav" aria-hidden="true"><mat-icon>home</mat-icon><mat-icon>search</mat-icon><mat-icon>add_box</mat-icon><mat-icon>smart_display</mat-icon><mat-icon>account_circle</mat-icon></span>
          </span>
        </a>
      </div>
    </section>`,
})
export class Instagram {
  c = CLINIC; highlights = IG_HIGHLIGHTS; video = signal(false) /* mude para true quando public/videos/instagram.mp4 existir */;
  tiles = [...IG_TILES, ...IG_TILES.slice(0, 6)];
}
