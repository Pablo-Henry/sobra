import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { environment } from '../../../../environments/environment';
import { CriarLancamentoDto } from '../../../nucleo/modelos';
import { ConfirmacaoService } from '../../../nucleo/servicos/confirmacao.service';
import { FormularioLancamento } from './formulario-lancamento';

describe('FormularioLancamento', () => {
  let http: HttpTestingController;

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
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEnvironmentNgxMask(),
        // Troca o SweetAlert2 real por um "sim" direto, pra não depender do DOM do pop-up no teste.
        { provide: ConfirmacaoService, useValue: { confirmar: async () => true } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  // abrirParaCriar também dispara o carregamento das categorias do tipo escolhido.
  // Esse GET não é o foco destes testes, então só atendemos ele pra não sobrar pendente.
  function atenderCategorias(): void {
    http.expectOne((requisicao) => requisicao.url.endsWith('/categorias')).flush([]);
  }

  // Agora o lançamento nasce no mês/ano visualizado no Painel, não mais inferido de uma data padrão.
  it('abrirParaCriar nasce com o campo de data vazio, independente do mês/ano visualizado', () => {
    const fixture = TestBed.createComponent(FormularioLancamento);

    fixture.componentInstance.abrirParaCriar('SAIDA', 3, 2030);
    fixture.detectChanges();
    atenderCategorias();

    const campoData = fixture.nativeElement.querySelector('#campo-data') as HTMLInputElement;
    expect(campoData.value).toBe('');
  });

  it('não exige o campo de data: formulário fica válido sem preenchê-lo', () => {
    const fixture = TestBed.createComponent(FormularioLancamento);
    fixture.componentInstance.abrirParaCriar('SAIDA', 11, 2026);
    fixture.detectChanges();
    atenderCategorias();

    const formulario = fixture.componentInstance['formulario'];
    formulario.controls.descricao.setValue('Mercado');
    formulario.controls.valor.setValue(50);
    formulario.controls.categoriaId.setValue('categoria-1');

    expect(formulario.controls.data.valid).toBe(true);
    expect(formulario.valid).toBe(true);
  });

  // Confirma que o POST usa o mês/ano visualizado recebido em abrirParaCriar (não uma data calculada),
  // e que a data da compra, deixada vazia, não é enviada no corpo.
  it('ao registrar sem preencher a data, envia mes/ano visualizados e omite a data', async () => {
    const fixture = TestBed.createComponent(FormularioLancamento);
    const componente = fixture.componentInstance;
    componente.abrirParaCriar('SAIDA', 12, 2026);
    fixture.detectChanges();
    atenderCategorias();

    const formulario = componente['formulario'];
    formulario.controls.descricao.setValue('Mercado');
    formulario.controls.valor.setValue(50);
    formulario.controls.categoriaId.setValue('categoria-1');

    await componente['salvar']();

    const requisicao = http.expectOne(`${environment.urlApi}/lancamentos`);
    const corpo = requisicao.request.body as CriarLancamentoDto;
    expect(corpo.mes).toBe(12);
    expect(corpo.ano).toBe(2026);
    expect(corpo.data).toBeUndefined();
    requisicao.flush({});
  });
});
