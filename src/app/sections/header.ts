import { Component, inject } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { CLINIC, NAV, whatsappLink } from '../data/clinic';

import { HmIcon } from './icon';
import { InstallService } from './install';
import { Bell } from './notices';

@Component({
  selector: 'hm-header',
  imports: [Bell, HmIcon, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, RouterLink, RouterLinkActive],
  template: `
    <mat-toolbar class="site-header">
      <div class="wrap bar">
        <a class="brand" routerLink="/" fragment="inicio" aria-label="Harmonia em Movimento, início">
          <img src="assets/logo-hm.jpg" alt="" width="48" height="48">
          <span><strong>{{ c.name }}</strong><small>{{ c.slogan }}</small></span>
        </a>
        <nav class="nav" aria-label="Principal">
          @for (n of nav; track n.label) {
            @if (n.fragment) { <a [routerLink]="n.route" [fragment]="n.fragment">{{ n.label }}</a> }
            @else { <a [routerLink]="n.route" routerLinkActive="active">{{ n.label }}</a> }
          }
        </nav>
        <hm-bell />
        <a mat-flat-button class="hm-btn hide-sm" [href]="wa" target="_blank" rel="noopener">Agendar Atendimento</a>
        <button mat-icon-button class="menu-btn" [matMenuTriggerFor]="menu" aria-label="Abrir menu"><mat-icon>menu</mat-icon></button>
        <mat-menu #menu="matMenu">
          @for (n of nav; track n.label) { <a mat-menu-item [routerLink]="n.route" [fragment]="n.fragment">{{ n.label }}</a> }
          @if (!inst.installed()) { <button mat-menu-item (click)="inst.open()"><mat-icon>install_mobile</mat-icon>Adicionar ao Celular</button> }
          <a mat-menu-item [href]="wa" target="_blank" rel="noopener"><hm-icon name="whatsapp" />Agendar pelo WhatsApp</a>
        </mat-menu>
      </div>
    </mat-toolbar>`,
})
export class Header {
  inst = inject(InstallService);
  c = CLINIC; nav = NAV; wa = whatsappLink();
}
