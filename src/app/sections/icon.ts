import { Component, input } from '@angular/core';

const WA = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.3-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

/** Ícones de marca (WhatsApp, Instagram) no mesmo tamanho dos ícones Material. */
@Component({
  selector: 'hm-icon',
  template: `
    @if (name() === 'whatsapp') {
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path [attr.d]="wa" /></svg>
    } @else if (name() === 'support') {
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.8" y="13" width="3.6" height="6" rx="1.6"/><rect x="17.6" y="13" width="3.6" height="6" rx="1.6"/>
        <path d="M20 19c0 1.7-1.6 2.6-4 2.6h-2"/><circle cx="12.6" cy="21.6" r="1.2" fill="currentColor"/>
        <path d="M9.2 10.6c0-1 .9-1.8 2.8-1.8s2.8.8 2.8 1.8c0 1.8-2.8 1.5-2.8 3.2" stroke-width="1.6"/><circle cx="12" cy="15.6" r=".6" fill="currentColor"/>
      </svg>
    } @else if (name() === 'maps') {
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
    } @else {
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    }`,
  host: { class: 'hm-icon' },
})
export class HmIcon { name = input<'whatsapp' | 'instagram' | 'maps' | 'support'>('whatsapp'); wa = WA; }
