import { ChartColumn, LayoutDashboard, LucideIconData, User } from 'lucide-angular';

// Lista única de links da navegação autenticada, usada na barra lateral e na navegação inferior.
export interface ItemNavegacao {
  rotulo: string;
  rota: string;
  icone: LucideIconData;
}

export const ITENS_NAVEGACAO: ItemNavegacao[] = [
  { rotulo: 'Painel', rota: '/painel', icone: LayoutDashboard },
  { rotulo: 'Relatórios', rota: '/relatorios', icone: ChartColumn },
  { rotulo: 'Perfil', rota: '/perfil', icone: User },
];
