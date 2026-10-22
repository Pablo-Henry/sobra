import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { CircleAlert, LucideAngularModule } from 'lucide-angular';

// Mostra a mensagem de erro de um campo quando ele já foi tocado e está inválido.
// O id gerado serve para o input apontar [aria-describedby] para este elemento.
@Component({
  selector: 'app-campo-erro',
  imports: [LucideAngularModule],
  templateUrl: './campo-erro.html',
  styleUrl: './campo-erro.css',
})
export class CampoErro {
  readonly controle = input.required<AbstractControl | null>();
  readonly mensagens = input.required<Record<string, string>>();
  readonly idCampo = input.required<string>();

  protected readonly iconeErro = CircleAlert;

  protected estaInvalido(): boolean {
    const controle = this.controle();
    if (!controle) {
      return false;
    }
    return controle.invalid && controle.touched;
  }

  protected primeiraMensagem(): string {
    const controle = this.controle();
    if (!controle) {
      return '';
    }
    const mensagens = this.mensagens();
    for (const chave of Object.keys(mensagens)) {
      if (controle.hasError(chave)) {
        return mensagens[chave];
      }
    }
    return '';
  }
}
