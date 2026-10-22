import { Component, computed, inject } from '@angular/core';
import { LucideAngularModule, Moon, Sun } from 'lucide-angular';
import { TemaService } from '../../../nucleo/servicos/tema.service';

// Botão que troca entre tema claro e escuro. Só exibe, quem decide é o TemaService.
@Component({
  selector: 'app-alternador-tema',
  imports: [LucideAngularModule],
  template: `
    <button
      type="button"
      class="botao-tema"
      id="botao-alternar-tema"
      [attr.aria-label]="rotulo()"
      (click)="tema.alternar()"
    >
      @if (tema.temaAtual() === 'dark') {
        <lucide-icon [img]="iconeSol" [size]="20" aria-hidden="true" />
      } @else {
        <lucide-icon [img]="iconeLua" [size]="20" aria-hidden="true" />
      }
    </button>
  `,
  styleUrl: './alternador-tema.css',
})
export class AlternadorTema {
  protected readonly tema = inject(TemaService);
  protected readonly iconeSol = Sun;
  protected readonly iconeLua = Moon;
  protected readonly rotulo = computed(() => {
    if (this.tema.temaAtual() === 'dark') {
      return 'Ativar modo claro';
    }
    return 'Ativar modo escuro';
  });
}
