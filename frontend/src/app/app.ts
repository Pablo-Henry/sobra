import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AlternadorTema } from './compartilhado/componentes/alternador-tema/alternador-tema';

// Tela temporária só para validar visualmente o design system (Tarefa 12).
// As telas de verdade (Entrar, Painel, Relatórios, Perfil) chegam nas próximas tarefas.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AlternadorTema],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
