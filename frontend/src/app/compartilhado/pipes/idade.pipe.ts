import { Pipe, PipeTransform } from '@angular/core';
import { calcularIdade } from '../utilitarios/datas';

// Mostra quantos anos uma pessoa tem, a partir da data de nascimento (ISO).
@Pipe({ name: 'idade' })
export class IdadePipe implements PipeTransform {
  transform(dataNascimento: string | null | undefined): number | null {
    if (!dataNascimento) {
      return null;
    }
    const nascimento = new Date(dataNascimento);
    if (isNaN(nascimento.getTime())) {
      return null;
    }
    return calcularIdade(nascimento, new Date());
  }
}
