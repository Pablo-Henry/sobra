import { Routes } from '@angular/router';
import { Casca } from './layout/casca/casca';
import { PaginaProvisoria } from './layout/casca/pagina-provisoria';

// Rotas provisórias só para validar a navegação da Casca (Tarefa 14).
// As rotas de verdade, com guards e lazy loading, chegam nas Tarefas 15 a 18.
export const routes: Routes = [
  {
    path: '',
    component: Casca,
    children: [
      { path: '', redirectTo: 'painel', pathMatch: 'full' },
      { path: 'painel', component: PaginaProvisoria, data: { titulo: 'Painel' } },
      { path: 'relatorios', component: PaginaProvisoria, data: { titulo: 'Relatórios' } },
      { path: 'perfil', component: PaginaProvisoria, data: { titulo: 'Perfil' } },
      { path: '**', redirectTo: 'painel' },
    ],
  },
];
