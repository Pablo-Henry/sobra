import { TestBed } from '@angular/core/testing';
import { SeletorMes } from './seletor-mes';

describe('SeletorMes', () => {
  it('mostra o rótulo do mês e ano por extenso', () => {
    const fixture = TestBed.createComponent(SeletorMes);
    fixture.componentRef.setInput('mes', 10);
    fixture.componentRef.setInput('ano', 2026);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Outubro de 2026');
  });

  it('emite o mês anterior, voltando o ano quando é janeiro', () => {
    const fixture = TestBed.createComponent(SeletorMes);
    fixture.componentRef.setInput('mes', 1);
    fixture.componentRef.setInput('ano', 2026);
    fixture.detectChanges();

    let valorEmitido: { mes: number; ano: number } | undefined;
    fixture.componentInstance.mudou.subscribe((valor) => (valorEmitido = valor));
    fixture.componentInstance.irParaMesAnterior();

    expect(valorEmitido).toEqual({ mes: 12, ano: 2025 });
  });

  it('emite o próximo mês, avançando o ano quando é dezembro', () => {
    const fixture = TestBed.createComponent(SeletorMes);
    fixture.componentRef.setInput('mes', 12);
    fixture.componentRef.setInput('ano', 2026);
    fixture.detectChanges();

    let valorEmitido: { mes: number; ano: number } | undefined;
    fixture.componentInstance.mudou.subscribe((valor) => (valorEmitido = valor));
    fixture.componentInstance.irParaProximoMes();

    expect(valorEmitido).toEqual({ mes: 1, ano: 2027 });
  });
});
