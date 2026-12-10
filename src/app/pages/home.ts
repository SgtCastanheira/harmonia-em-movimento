import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Header } from '../sections/header';
import { Hero } from '../sections/hero';
import { Services } from '../sections/services';
import { Guide } from '../sections/guide';
import { Pilates } from '../sections/pilates';
import { Clinic } from '../sections/clinic';
import { Steps } from '../sections/steps';
import { Faq } from '../sections/faq';
import { Instagram } from '../sections/instagram';
import { Location } from '../sections/location';
import { CtaFooter } from '../sections/footer';

@Component({
  selector: 'hm-home',
  imports: [RouterLink, Header, Hero, Services, Guide, Pilates, Clinic, Steps, Faq, Instagram, Location, CtaFooter],
  template: `
    <a class="skip" routerLink="." fragment="conteudo">Pular para o conteúdo</a><hm-header />
    <main id="conteudo" tabindex="-1">
      <hm-hero /><hm-clinic /><hm-services /><hm-guide /><hm-pilates />
      <hm-steps /><hm-faq /><hm-instagram /><hm-location />
    </main>
    <hm-cta-footer />`,
})
export class Home {}
