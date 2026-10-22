import { Component, effect, ElementRef, input, OnDestroy, viewChild } from '@angular/core';
import { gsap } from 'gsap';

const RAIO = 52;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

// Cada anel precisa de um id de gradiente próprio, senão todos os SVGs da
// página apontariam para o mesmo <linearGradient>.
let proximoIdGradiente = 0;

// Anel de progresso em SVG: o traço desenha com GSAP até o percentual informado.
@Component({
  selector: 'app-anel-progresso',
  templateUrl: './anel-progresso.html',
  styleUrl: './anel-progresso.css',
})
export class AnelProgresso implements OnDestroy {
  readonly percentual = input.required<number>();
  readonly rotulo = input.required<string>();

  protected readonly raio = RAIO;
  protected readonly circunferencia = CIRCUNFERENCIA;
  protected readonly idGradiente = `anel-progresso-gradiente-${proximoIdGradiente++}`;

  private readonly elementoArco = viewChild.required<ElementRef<SVGCircleElement>>('arco');
  private readonly elementoNumero = viewChild.required<ElementRef<HTMLElement>>('numero');
  private contexto?: gsap.Context;

  constructor() {
    effect(() => {
      const percentualAlvo = this.limitarPercentual(this.percentual());
      const arco = this.elementoArco().nativeElement;
      const numero = this.elementoNumero().nativeElement;
      const deslocamentoFinal = CIRCUNFERENCIA - (percentualAlvo / 100) * CIRCUNFERENCIA;

      this.contexto?.revert();
      this.contexto = gsap.context(() => {
        const estado = { percentual: 0 };
        const midia = gsap.matchMedia();
        midia.add('(prefers-reduced-motion: no-preference)', () => {
          gsap.to(estado, {
            percentual: percentualAlvo,
            duration: 0.8,
            ease: 'power2.out',
            onUpdate: () => {
              numero.textContent = `${Math.round(estado.percentual)}%`;
            },
          });
          gsap.to(arco, {
            strokeDashoffset: deslocamentoFinal,
            duration: 0.8,
            ease: 'power2.out',
          });
        });
        midia.add('(prefers-reduced-motion: reduce)', () => {
          numero.textContent = `${percentualAlvo}%`;
          gsap.set(arco, { strokeDashoffset: deslocamentoFinal });
        });
      });
    });
  }

  // O percentual nunca aparece negativo nem passa de 100, mesmo que a sobra seja negativa.
  private limitarPercentual(valor: number): number {
    if (valor < 0) {
      return 0;
    }
    if (valor > 100) {
      return 100;
    }
    return Math.round(valor);
  }

  ngOnDestroy(): void {
    this.contexto?.revert();
  }
}
