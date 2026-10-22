import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Raiz do app: só o roteador. A Casca (cabeçalho, barra lateral, navegação) mora nas rotas.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {}
