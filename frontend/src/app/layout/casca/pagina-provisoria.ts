import { Component, input } from '@angular/core';

// Tela provisória só para validar a navegação da Casca (Tarefa 14).
// As telas de verdade (Painel, Relatórios, Perfil) chegam nas Tarefas 15 a 18.
@Component({
  selector: 'app-pagina-provisoria',
  template: `
    <div class="cartao pagina-provisoria">
      <p class="rotulo">Em construção</p>
      <h2>{{ titulo() }}</h2>
      <p>Esta tela ainda será implementada numa próxima tarefa.</p>
    </div>
  `,
  styles: `
    .pagina-provisoria { max-width: 480px; }
  `,
})
export class PaginaProvisoria {
  readonly titulo = input<string>('Página');
}
