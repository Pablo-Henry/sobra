import { Component, effect, input, signal } from '@angular/core';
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

  // O app roda sem zone.js: marcar o campo como tocado não avisa o Angular sozinho.
  // Esse contador força a tela a reler o estado do controle a cada evento dele.
  private readonly versao = signal(0);

  constructor() {
    effect((aoLimpar) => {
      const controle = this.controle();
      if (!controle) {
        return;
      }
      const inscricao = controle.events.subscribe(() => this.versao.update((valor) => valor + 1));
      aoLimpar(() => inscricao.unsubscribe());
    });
  }

  protected estaInvalido(): boolean {
    this.versao();
    const controle = this.controle();
    if (!controle) {
      return false;
    }
    return controle.invalid && controle.touched;
  }

  protected primeiraMensagem(): string {
    this.versao();
    const controle = this.controle();
    if (!controle) {
      return '';
    }
    // Erro vindo da API é dinâmico: o texto já chega pronto no próprio erro, não no mapa estático.
    if (controle.hasError('api')) {
      return String(controle.getError('api'));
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
