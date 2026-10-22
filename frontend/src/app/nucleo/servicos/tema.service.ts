import { Injectable, signal } from '@angular/core';

export type Tema = 'light' | 'dark';

const CHAVE_TEMA = 'sobra-tema';

// Guarda o tema atual e troca entre claro e escuro. Única instância no app (Singleton).
@Injectable({ providedIn: 'root' })
export class TemaService {
  // O script do index.html já escolheu o tema inicial. Aqui só lemos o que ele aplicou.
  readonly temaAtual = signal<Tema>(this.lerTemaAplicado());

  alternar(): void {
    let novoTema: Tema = 'dark';
    if (this.temaAtual() === 'dark') {
      novoTema = 'light';
    }
    this.aplicar(novoTema);
  }

  private aplicar(tema: Tema): void {
    document.documentElement.setAttribute('data-bs-theme', tema);
    try {
      localStorage.setItem(CHAVE_TEMA, tema);
    } catch {
      // Sem localStorage o tema só não fica salvo, mas o app continua funcionando
    }
    this.temaAtual.set(tema);
  }

  private lerTemaAplicado(): Tema {
    if (document.documentElement.getAttribute('data-bs-theme') === 'dark') {
      return 'dark';
    }
    return 'light';
  }
}
