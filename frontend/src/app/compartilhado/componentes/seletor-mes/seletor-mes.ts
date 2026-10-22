import { Component, computed, input, output } from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';

export interface MesAno {
  mes: number;
  ano: number;
}

const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

// Seletor de mês/ano com setas para trocar, usado no Painel e nos Relatórios.
@Component({
  selector: 'app-seletor-mes',
  imports: [LucideAngularModule],
  templateUrl: './seletor-mes.html',
  styleUrl: './seletor-mes.css',
})
export class SeletorMes {
  readonly mes = input.required<number>();
  readonly ano = input.required<number>();
  readonly mudou = output<MesAno>();

  protected readonly iconeAnterior = ChevronLeft;
  protected readonly iconeProximo = ChevronRight;

  protected readonly rotulo = computed(() => `${NOMES_MESES[this.mes() - 1]} de ${this.ano()}`);

  irParaMesAnterior(): void {
    let novoMes = this.mes() - 1;
    let novoAno = this.ano();
    if (novoMes < 1) {
      novoMes = 12;
      novoAno = novoAno - 1;
    }
    this.mudou.emit({ mes: novoMes, ano: novoAno });
  }

  irParaProximoMes(): void {
    let novoMes = this.mes() + 1;
    let novoAno = this.ano();
    if (novoMes > 12) {
      novoMes = 1;
      novoAno = novoAno + 1;
    }
    this.mudou.emit({ mes: novoMes, ano: novoAno });
  }
}
