import { Routes } from '@angular/router';
import { Casca } from './layout/casca/casca';
import { PaginaProvisoria } from './layout/casca/pagina-provisoria';
import { VitrineComponentes } from './layout/casca/vitrine-componentes';

// Rotas provisórias só para validar a navegação da Casca (Tarefa 14).
// As rotas de verdade, com guards e lazy loading, chegam nas Tarefas 15 a 18.
export const routes: Routes = [
  {
    path: '',
    component: Casca,
    children: [
      { path: '', redirectTo: 'painel', pathMatch: 'full' },
      // Vitrine temporária dos componentes compartilhados; vira o Painel de verdade na Tarefa 16.
      { path: 'painel', component: VitrineComponentes },
      { path: 'relatorios', component: PaginaProvisoria, data: { titulo: 'Relatórios' } },
      { path: 'perfil', component: PaginaProvisoria, data: { titulo: 'Perfil' } },
      { path: '**', redirectTo: 'painel' },
    ],
  },
];
