import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';

// Facade do SweetAlert2 em modo toast. Os componentes nunca chamam Swal direto.
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  sucesso(mensagem: string): void {
    this.mostrar('success', mensagem);
  }

  erro(mensagem: string): void {
    this.mostrar('error', mensagem);
  }

  aviso(mensagem: string): void {
    this.mostrar('warning', mensagem);
  }

  private mostrar(icone: SweetAlertIcon, mensagem: string): void {
    let posicao: 'top' | 'top-end' = 'top';
    if (window.matchMedia('(min-width: 992px)').matches) {
      posicao = 'top-end';
    }
    Swal.fire({
      toast: true,
      position: posicao,
      icon: icone,
      text: mensagem, // "text" escapa HTML; nunca usar "html" com dados do usuário
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
      customClass: { popup: 'sobra-toast' },
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });
  }
}
