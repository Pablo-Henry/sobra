import { Routes } from '@angular/router';
import { Casca } from './layout/casca/casca';
import { PaginaProvisoria } from './layout/casca/pagina-provisoria';
import { autenticadoGuard } from './nucleo/guards/autenticado.guard';
import { visitanteGuard } from './nucleo/guards/visitante.guard';

export const routes: Routes = [
  {
    path: 'entrar',
    loadComponent: () => import('./paginas/entrar/entrar').then((modulo) => modulo.Entrar),
    canActivate: [visitanteGuard],
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./paginas/cadastro/cadastro').then((modulo) => modulo.Cadastro),
    canActivate: [visitanteGuard],
  },
  {
    path: '',
    component: Casca,
    canActivate: [autenticadoGuard],
    children: [
      { path: '', redirectTo: 'painel', pathMatch: 'full' },
      { path: 'painel', loadComponent: () => import('./paginas/painel/painel').then((modulo) => modulo.Painel) },
      { path: 'relatorios', loadComponent: () => import('./paginas/relatorios/relatorios').then((modulo) => modulo.Relatorios) },
      { path: 'perfil', component: PaginaProvisoria, data: { titulo: 'Perfil' } },
      { path: '**', redirectTo: 'painel' },
    ],
  },
];
