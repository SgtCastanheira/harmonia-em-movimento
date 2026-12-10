import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { GALLERY } from '../data/clinic';

@Component({
  selector: 'hm-lightbox',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="lightbox">
      @if (data.src) { <img [src]="data.src" [alt]="data.caption"> } @else { <div class="ph"><mat-icon>photo_camera</mat-icon></div> }
      <p>{{ data.caption }}</p>
      <button mat-stroked-button class="hm-btn" mat-dialog-close>Fechar</button>
    </div>`,
})
export class Lightbox { data = inject<{ caption: string; src: string }>(MAT_DIALOG_DATA); }


@Component({
  selector: 'hm-gallery',
  imports: [MatDialogModule, MatIconModule],
  template: `
    <div id="estrutura" class="strip">
      <div class="marquee photos" role="region" aria-label="Fotos da estrutura da clínica">
        <div class="marquee-track slow">
          @for (copy of [0, 1]; track copy) {
            <ul class="marquee-set" [attr.aria-hidden]="copy === 1 ? 'true' : null">
              @for (g of items; track g.caption) {
                <li>
                  <button type="button" class="tile" (click)="open(g)" [attr.tabindex]="copy === 1 ? -1 : null" [attr.aria-label]="'Ampliar foto: ' + g.caption">
                    <img [src]="g.src" alt="" draggable="false">
                    <span>{{ g.caption }}</span>
                  </button>
                </li>
              }
            </ul>
          }
        </div>
      </div>
      <div class="wrap"><p class="note">Toque em uma foto para ampliar.</p></div>
    </div>`,
})
export class Gallery {
  items = GALLERY; private dialog = inject(MatDialog);
  open(g: { caption: string; src: string }) { this.dialog.open(Lightbox, { data: g, maxWidth: '92vw', panelClass: 'hm-dialog', ariaLabel: 'Foto ampliada: ' + g.caption }); }
}
