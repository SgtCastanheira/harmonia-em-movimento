import { Component, Injectable, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

type Platform = 'ios' | 'android' | 'desktop';

/** Detecta aparelho, guarda o evento de instalação do Chrome/Android e abre o passo a passo. */
@Injectable({ providedIn: 'root' })
export class InstallService {
  private dialog = inject(MatDialog);
  private deferred: any = null;
  installed = signal(typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true));
  platform: Platform = (() => {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    return 'desktop';
  })();
  constructor() {
    addEventListener('beforeinstallprompt', (e: Event) => { e.preventDefault(); this.deferred = e; });
    addEventListener('appinstalled', () => { this.installed.set(true); this.deferred = null; });
  }
  async open() {
    if (this.deferred) {
      this.deferred.prompt();
      await this.deferred.userChoice;
      this.deferred = null;
      return;
    }
    this.dialog.open(InstallGuide, { data: this.platform, maxWidth: '440px', width: '92vw', autoFocus: 'dialog' });
  }
}

@Component({
  selector: 'hm-install-guide',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="pwa">
      <div class="pwa-top"><img src="assets/icon-192.png" alt="" width="56" height="56"><div><h2 mat-dialog-title>Adicione o Site ao Seu Celular</h2><p>Abra a Harmonia direto da tela inicial, como um aplicativo.</p></div></div>
      <ol class="pwa-steps">
        @for (s of steps(); track s.t; let i = $index) {
          <li><span class="n">{{ i + 1 }}</span><span class="ico"><mat-icon aria-hidden="true">{{ s.i }}</mat-icon></span><span><strong>{{ s.t }}</strong><small>{{ s.s }}</small></span></li>
        }
      </ol>
      @if (ios && !safari) { <p class="warn"><mat-icon aria-hidden="true">info</mat-icon>No iPhone, abra este endereço no <b>Safari</b> para conseguir adicionar.</p> }
      <div class="pwa-actions"><button mat-flat-button class="hm-btn" mat-dialog-close>Entendi</button></div>
    </div>`,
})
export class InstallGuide {
  platform: Platform = inject<Platform>(MAT_DIALOG_DATA);
  ios = this.platform === 'ios';
  safari = !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  steps = signal(this.platform === 'ios' ? [
    { i: 'ios_share', t: 'Toque em Compartilhar', s: 'O ícone de quadrado com seta para cima, na barra do Safari.' },
    { i: 'add_box', t: 'Escolha "Adicionar à Tela de Início"', s: 'Role a lista de opções para baixo, se não aparecer logo.' },
    { i: 'check_circle', t: 'Toque em Adicionar', s: 'O ícone da Harmonia aparece na sua tela inicial.' },
  ] : [
    { i: 'more_vert', t: 'Toque no menu do navegador', s: 'Os três pontinhos no canto superior do Chrome.' },
    { i: 'install_mobile', t: 'Escolha "Instalar aplicativo"', s: 'Ou "Adicionar à tela inicial", dependendo do aparelho.' },
    { i: 'check_circle', t: 'Confirme em Instalar', s: 'O ícone da Harmonia aparece junto dos seus aplicativos.' },
  ]);
}

@Component({
  selector: 'hm-install-btn',
  imports: [MatIconModule],
  template: `
    @if (!svc.installed()) {
      <button type="button" class="install-btn" (click)="svc.open()"><mat-icon aria-hidden="true">install_mobile</mat-icon>Adicionar ao Celular</button>
    }`,
})
export class InstallButton { svc = inject(InstallService); }
