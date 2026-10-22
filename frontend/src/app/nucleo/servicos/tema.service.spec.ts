import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

describe('TemaService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-bs-theme', 'light');
  });

  it('lê o tema já aplicado no html', () => {
    const servico = TestBed.inject(TemaService);
    expect(servico.temaAtual()).toBe('light');
  });

  it('alterna, aplica no html e salva a escolha', () => {
    const servico = TestBed.inject(TemaService);
    servico.alternar();
    expect(servico.temaAtual()).toBe('dark');
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
    expect(localStorage.getItem('sobra-tema')).toBe('dark');
  });
});
