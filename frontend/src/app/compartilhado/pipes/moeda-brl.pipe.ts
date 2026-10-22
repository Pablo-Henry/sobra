import { Pipe, PipeTransform } from '@angular/core';

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// Mostra centavos como reais formatados, ex: 123456 vira "R$ 1.234,56".
@Pipe({ name: 'moedaBrl' })
export class MoedaBrlPipe implements PipeTransform {
  transform(centavos: number | null | undefined): string {
    if (centavos === null || centavos === undefined) {
      return formatador.format(0);
    }
    return formatador.format(centavos / 100);
  }
}
