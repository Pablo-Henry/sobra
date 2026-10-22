import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AutenticacaoService } from './autenticacao.service';

describe('AutenticacaoService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  it('trata localStorage corrompido como se não houvesse usuário salvo', () => {
    localStorage.setItem('sobra-usuario', '{isso não é json válido');

    const servico = TestBed.inject(AutenticacaoService);

    expect(servico.usuario()).toBeNull();
    expect(localStorage.getItem('sobra-usuario')).toBeNull();
  });

  it('lê o usuário salvo quando o localStorage está íntegro', () => {
    localStorage.setItem('sobra-usuario', JSON.stringify({ id: '1', nome: 'Maria' }));

    const servico = TestBed.inject(AutenticacaoService);

    expect(servico.usuario()?.nome).toBe('Maria');
  });
});
