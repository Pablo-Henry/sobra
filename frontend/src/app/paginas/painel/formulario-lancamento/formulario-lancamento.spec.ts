import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { FormularioLancamento } from './formulario-lancamento';

describe('FormularioLancamento', () => {
  beforeEach(() => {
    // O jsdom (ambiente dos testes) não implementa <dialog>. Simula só o básico
    // pra não quebrar o componente, que abre o modal nativo ao criar um lançamento.
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement): void {
        this.open = true;
      };
      HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
        this.open = false;
      };
    }
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideEnvironmentNgxMask()],
    });
  });

  // RN09: a data do lançamento só aceita 01/01/2000 até 31/12 do ano seguinte ao atual.
  // O Painel não limita a navegação de mês/ano, então a data padrão precisa se proteger sozinha.
  it('limita o ano da data padrão ao ano atual + 1 quando o mês visualizado está no futuro distante', () => {
    const fixture = TestBed.createComponent(FormularioLancamento);
    const anoMaximoEsperado = new Date().getFullYear() + 1;

    fixture.componentInstance.abrirParaCriar('SAIDA', 3, 2030);
    fixture.detectChanges();

    const campoData = fixture.nativeElement.querySelector('#campo-data') as HTMLInputElement;
    expect(campoData.value).toBe(`${anoMaximoEsperado}-03-01`);
  });

  it('limita o ano da data padrão a 2000 quando o mês visualizado está antes do intervalo aceito', () => {
    const fixture = TestBed.createComponent(FormularioLancamento);

    fixture.componentInstance.abrirParaCriar('SAIDA', 6, 1999);
    fixture.detectChanges();

    const campoData = fixture.nativeElement.querySelector('#campo-data') as HTMLInputElement;
    expect(campoData.value).toBe('2000-06-01');
  });
});
