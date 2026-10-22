import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LogOut, LucideAngularModule } from 'lucide-angular';
import { MENSAGENS } from '../../nucleo/mensagens';
import { AutenticacaoService } from '../../nucleo/servicos/autenticacao.service';
import { ConfirmacaoService } from '../../nucleo/servicos/confirmacao.service';
import { NotificacaoService } from '../../nucleo/servicos/notificacao.service';
import { AlternadorTema } from '../../compartilhado/componentes/alternador-tema/alternador-tema';
import { ITENS_NAVEGACAO } from '../casca/itens-navegacao';

// Barra lateral fixa do desktop, com navegação, tema e o botão de sair.
@Component({
  selector: 'app-barra-lateral',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, AlternadorTema],
  templateUrl: './barra-lateral.html',
  styleUrl: './barra-lateral.css',
})
export class BarraLateral {
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly autenticacao = inject(AutenticacaoService);
  private readonly notificacao = inject(NotificacaoService);

  protected readonly itens = ITENS_NAVEGACAO;
  protected readonly iconeSair = LogOut;

  // Confirma antes de encerrar a sessão, nunca chama o Swal direto.
  async sair(): Promise<void> {
    const confirmou = await this.confirmacao.confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar de novo para ver suas finanças.',
      textoBotao: 'Sair',
    });
    if (!confirmou) {
      return;
    }
    this.autenticacao.sair();
    this.notificacao.sucesso(MENSAGENS.sucesso.sair);
  }
}
