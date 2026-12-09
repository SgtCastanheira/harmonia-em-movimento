import { Component, Injectable, computed, inject, signal } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { NOTICES, Notice, whatsappLink } from '../data/clinic';
import { HmIcon } from './icon';

const KEY = 'hm-notices-seen';

@Injectable({ providedIn: 'root' })
export class NoticesService {
  private dialog = inject(MatDialog);
  /** Avisos dentro da validade (a data limite vale até o fim do dia). */
  active = NOTICES.filter(n => new Date(n.until + 'T23:59:59') >= new Date());
  private seen = signal<string[]>(this.read());
  unread = computed(() => this.active.filter(n => !this.seen().includes(n.id)).length);
  private read(): string[] { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; } }
  open() {
    this.dialog.open(NoticesDialog, { maxWidth: '460px', width: '94vw', maxHeight: '92vh', autoFocus: 'dialog' });
    const ids = this.active.map(n => n.id);
    this.seen.set(ids);
    try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* sem armazenamento: o aviso só volta a contar como novo */ }
  }
}

@Component({
  selector: 'hm-notices-dialog',
  imports: [MatDialogModule, MatIconModule, HmIcon],
  template: `
    <div class="nt">
      <div class="nt-top"><h2 mat-dialog-title>Avisos e Promoções</h2><button type="button" class="nt-x" mat-dialog-close aria-label="Fechar"><mat-icon>close</mat-icon></button></div>
      <div class="nt-list">
        @for (n of list; track n.id) {
          <article class="nt-item">
            <span class="tag">{{ n.type === 'promocao' ? 'Promoção' : 'Aviso' }}</span>
            @if (n.image) { <img [src]="n.image" [alt]="n.alt ?? n.title" loading="eager"> }
            <h3>{{ n.title }}</h3>
            <p>{{ n.text }}</p>
            @if (n.cta) { <a class="wa-cta" [href]="link(n)" target="_blank" rel="noopener"><hm-icon name="whatsapp" /><span>{{ n.cta.label }}</span></a> }
          </article>
        }
      </div>
    </div>`,
})
export class NoticesDialog {
  list = inject(NoticesService).active;
  link(n: Notice) { return whatsappLink(n.cta!.message); }
}

@Component({
  selector: 'hm-bell',
  imports: [MatIconModule],
  template: `
    @if (svc.active.length) {
      <button type="button" class="bell" (click)="svc.open()" [attr.aria-label]="svc.unread() ? 'Avisos e promoções: ' + svc.unread() + ' novo(s)' : 'Avisos e promoções'">
        <mat-icon aria-hidden="true">notifications</mat-icon>
        @if (svc.unread()) { <span class="bell-badge" aria-hidden="true">{{ svc.unread() }}</span> }
      </button>
    }`,
})
export class Bell { svc = inject(NoticesService); }
