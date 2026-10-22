import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  input,
  OnDestroy,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { gsap } from 'gsap';

export interface OpcaoToggle {
  valor: string;
  rotulo: string;
}

// Toggle segmentado (Entradas | Saídas, Mensal | Anual). O indicador desliza com GSAP.
@Component({
  selector: 'app-toggle-segmentado',
  templateUrl: './toggle-segmentado.html',
  styleUrl: './toggle-segmentado.css',
})
export class ToggleSegmentado implements AfterViewInit, OnDestroy {
  readonly opcoes = input.required<OpcaoToggle[]>();
  readonly valor = input.required<string>();
  readonly mudou = output<string>();

  private readonly indicador = viewChild.required<ElementRef<HTMLElement>>('indicador');
  private readonly botoes = viewChildren<ElementRef<HTMLButtonElement>>('botao');
  private contexto?: gsap.Context;
  private jaPosicionou = false;

  constructor() {
    effect(() => {
      this.opcoes();
      this.valor();
      this.botoes();
      this.posicionarIndicador();
    });
  }

  ngAfterViewInit(): void {
    this.posicionarIndicador();
  }

  selecionar(novoValor: string): void {
    if (novoValor === this.valor()) {
      return;
    }
    this.mudou.emit(novoValor);
  }

  // Move o indicador até o botão da opção ativa, respeitando o movimento reduzido.
  private posicionarIndicador(): void {
    const botoes = this.botoes();
    const indiceAtivo = this.opcoes().findIndex((opcao) => opcao.valor === this.valor());
    const botaoAtivo = botoes[indiceAtivo];
    if (!botaoAtivo) {
      return;
    }
    const elementoIndicador = this.indicador().nativeElement;
    const alvo = botaoAtivo.nativeElement;

    this.contexto?.revert();
    this.contexto = gsap.context(() => {
      const midia = gsap.matchMedia();
      midia.add('(prefers-reduced-motion: no-preference)', () => {
        if (!this.jaPosicionou) {
          gsap.set(elementoIndicador, { x: alvo.offsetLeft, width: alvo.offsetWidth });
          return;
        }
        gsap.to(elementoIndicador, {
          x: alvo.offsetLeft,
          width: alvo.offsetWidth,
          duration: 0.35,
          ease: 'power2.out',
        });
      });
      midia.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(elementoIndicador, { x: alvo.offsetLeft, width: alvo.offsetWidth });
      });
    });
    this.jaPosicionou = true;
  }

  ngOnDestroy(): void {
    this.contexto?.revert();
  }
}
