import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

export interface OpcoesConfirmacao {
  titulo: string;
  mensagem: string;
  textoBotao: string;
  destrutiva?: boolean;
}

// Facade do SweetAlert2 para modais de confirmação. Os componentes nunca chamam Swal direto.
@Injectable({ providedIn: 'root' })
export class ConfirmacaoService {
  // Abre o pop-up e responde true só se a pessoa clicar no botão de ação.
  async confirmar(opcoes: OpcoesConfirmacao): Promise<boolean> {
    let classeBotao = 'btn btn-primario';
    let focarCancelar = false;
    let mensagem = opcoes.mensagem;
    if (opcoes.destrutiva) {
      classeBotao = 'btn btn-perigo';
      focarCancelar = true;
      mensagem = `${opcoes.mensagem} Esta ação não pode ser desfeita.`;
    }
    const resultado = await Swal.fire({
      title: opcoes.titulo,
      text: mensagem, // "text" escapa HTML; nunca usar "html" com dados do usuário
      showCancelButton: true,
      confirmButtonText: opcoes.textoBotao,
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      focusCancel: focarCancelar,
      buttonsStyling: false,
      customClass: {
        popup: 'sobra-modal',
        title: 'sobra-modal-titulo',
        htmlContainer: 'sobra-modal-texto',
        confirmButton: classeBotao,
        cancelButton: 'btn btn-secundario',
        actions: 'sobra-modal-acoes',
      },
    });
    return resultado.isConfirmed;
  }
}
