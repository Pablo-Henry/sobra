import { Component, computed, effect, ElementRef, input, OnDestroy, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';
import { SituacaoSobra } from '../../../nucleo/modelos';
import { formatarBrl } from '../../utilitarios/dinheiro';
import { rotuloSituacao } from '../../utilitarios/rotulo-situacao';

export type TipoCartaoResumo = 'entrada' | 'saida' | 'sobra';

// Card com ícone, rótulo, valor que conta com GSAP e um badge de status.
@Component({
  selector: 'app-cartao-resumo',
  imports: [LucideAngularModule],
  templateUrl: './cartao-resumo.html',
  styleUrl: './cartao-resumo.css',
})
export class CartaoResumo implements OnDestroy {
  readonly rotulo = input.required<string>();
  readonly icone = input.required<LucideIconData>();
  readonly valorEmCentavos = input.required<number>();
  readonly tipo = input.required<TipoCartaoResumo>();
  readonly situacao = input<SituacaoSobra>();

  private readonly elementoValor = viewChild.required<ElementRef<HTMLElement>>('valor');
  private contexto?: gsap.Context;

  // Texto e classe do badge mudam conforme o tipo do cartão.
  protected readonly textoBadge = computed(() => {
    if (this.tipo() === 'entrada') {
      return 'Entradas';
    }
    if (this.tipo() === 'saida') {
      return 'Saídas';
    }
    const situacao = this.situacao();
    if (situacao) {
      return rotuloSituacao(situacao);
    }
    return '';
  });

  protected readonly classeBadge = computed(() => {
    if (this.tipo() === 'entrada') {
      return 'badge-entrada';
    }
    if (this.tipo() === 'saida') {
      return 'badge-saida';
    }
    return `badge-sobra-${this.situacao()}`;
  });

  constructor() {
    // Padrão de animação de contagem: refaz o tween sempre que o valor final mudar.
    effect(() => {
      const centavosFinal = this.valorEmCentavos();
      const alvo = this.elementoValor().nativeElement;
      this.contexto?.revert();
      this.contexto = gsap.context(() => {
        const contador = { valor: 0 };
        const midia = gsap.matchMedia();
        midia.add('(prefers-reduced-motion: no-preference)', () => {
          gsap.to(contador, {
            valor: centavosFinal,
            duration: 0.8,
            ease: 'power2.out',
            onUpdate: () => {
              alvo.textContent = formatarBrl(Math.round(contador.valor));
            },
          });
        });
        midia.add('(prefers-reduced-motion: reduce)', () => {
          alvo.textContent = formatarBrl(centavosFinal);
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.contexto?.revert();
  }
}
