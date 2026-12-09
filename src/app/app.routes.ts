import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { Planos } from './pages/planos';

export const routes: Routes = [{ path: '', component: Home }, { path: 'planos-pilates', component: Planos, title: 'Planos de Pilates — Harmonia em Movimento' }, { path: '**', redirectTo: '' }];
