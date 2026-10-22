import { AbstractControl, ValidationErrors } from '@angular/forms';

// RN09: a data do lançamento vai de 01/01/2000 até 31/12 do ano seguinte ao atual.
export function dataLancamentoValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null;
  }
  const data = new Date(`${valor}T00:00:00`);
  if (isNaN(data.getTime())) {
    return { dataLancamento: true };
  }
  const limiteMinimo = new Date('2000-01-01T00:00:00');
  const anoLimiteMaximo = new Date().getFullYear() + 1;
  const limiteMaximo = new Date(`${anoLimiteMaximo}-12-31T23:59:59`);
  if (data < limiteMinimo || data > limiteMaximo) {
    return { dataLancamento: true };
  }
  return null;
}
