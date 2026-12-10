import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { Planos } from './pages/planos';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Harmonia em Movimento · Fisioterapia e Pilates em Cuiabá',
    data: { caminho: '', descricao: 'Clínica multidisciplinar em Cuiabá (CPA IV): fisioterapia, Pilates, psicologia e massoterapia. Agende pelo WhatsApp.' },
  },
  {
    path: 'planos-pilates',
    component: Planos,
    title: 'Planos de Pilates — Harmonia em Movimento',
    data: { caminho: 'planos-pilates/', descricao: 'Monte seu plano de Pilates na Harmonia em Movimento, em Cuiabá: escolha a modalidade, o perfil e a frequência e fale com a equipe pelo WhatsApp.' },
  },
  { path: '**', redirectTo: '' },
];
