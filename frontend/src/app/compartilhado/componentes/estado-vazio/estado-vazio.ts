import { Component, input, output } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

// Estado vazio reutilizável: ícone, texto amigável e um botão de ação.
@Component({
  selector: 'app-estado-vazio',
  imports: [LucideAngularModule],
  templateUrl: './estado-vazio.html',
  styleUrl: './estado-vazio.css',
})
export class EstadoVazio {
  readonly icone = input.required<LucideIconData>();
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
  readonly textoBotao = input<string>();
  readonly idBotao = input<string>();
  readonly acao = output<void>();
}
