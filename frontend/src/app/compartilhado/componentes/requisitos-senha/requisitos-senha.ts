import { Component, computed, input } from '@angular/core';
import { Check, LucideAngularModule, X } from 'lucide-angular';
import { calcularRequisitosSenha } from '../../utilitarios/requisitos-senha';

interface ItemRequisito {
  texto: string;
  atendido: boolean;
}

// Lista de regras da senha, com check/xis atualizados a cada letra digitada.
@Component({
  selector: 'app-requisitos-senha',
  imports: [LucideAngularModule],
  templateUrl: './requisitos-senha.html',
  styleUrl: './requisitos-senha.css',
})
export class RequisitosSenha {
  readonly senha = input<string>('');

  protected readonly iconeOk = Check;
  protected readonly iconeFalta = X;

  protected readonly itens = computed<ItemRequisito[]>(() => {
    const requisitos = calcularRequisitosSenha(this.senha());
    return [
      { texto: 'De 8 a 16 caracteres', atendido: requisitos.tamanho },
      { texto: 'Pelo menos 1 letra', atendido: requisitos.letra },
      { texto: 'Pelo menos 1 número', atendido: requisitos.numero },
      { texto: 'Pelo menos 1 caractere especial', atendido: requisitos.caractereEspecial },
    ];
  });
}
