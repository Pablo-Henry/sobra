import { FormControl, FormGroup } from '@angular/forms';
import { cpfValidador } from './cpf.validador';
import { senhaForteValidador } from './senha-forte.validador';
import { telefoneValidador } from './telefone.validador';
import { idadeValidador } from './idade.validador';
import { senhasIguaisValidador } from './senhas-iguais.validador';
import { textoLivreValidador } from './texto-livre.validador';
import { dataLancamentoValidador } from './data-lancamento.validador';
import { prazoMetaValidador } from './prazo-meta.validador';

describe('validadores', () => {
  it('cpf', () => {
    expect(cpfValidador(new FormControl('52998224725'))).toBeNull();
    expect(cpfValidador(new FormControl('52998224724'))).toEqual({ cpf: true });
  });
  it('senha forte', () => {
    expect(senhaForteValidador(new FormControl('Abc123!@'))).toBeNull();
    expect(senhaForteValidador(new FormControl('Abc12345'))).toEqual({ senhaForte: true });
  });
  it('telefone', () => {
    expect(telefoneValidador(new FormControl('11912345678'))).toBeNull();
    expect(telefoneValidador(new FormControl('11812345678'))).toEqual({ telefone: true });
  });
  it('idade a partir da data de nascimento', () => {
    expect(idadeValidador(16, 120)(new FormControl('1998-04-15'))).toBeNull();
    const ontem = new Date(Date.now() - 86400000).toISOString().substring(0, 10);
    expect(idadeValidador(16, 120)(new FormControl(ontem))).toEqual({ idade: true });
  });
  it('senhas iguais no grupo', () => {
    const grupo = new FormGroup({ senha: new FormControl('Abc123!@'), confirmacao: new FormControl('Abc123!#') });
    expect(senhasIguaisValidador('senha', 'confirmacao')(grupo)).toEqual({ senhasDiferentes: true });
  });
  it('texto livre: tamanho e caracteres proibidos', () => {
    const validador = textoLivreValidador(2, 10);
    expect(validador(new FormControl('Mercado'))).toBeNull();
    expect(validador(new FormControl('A'))).toEqual({ textoLivre: true });
    expect(validador(new FormControl('Texto bem comprido demais'))).toEqual({ textoLivre: true });
    expect(validador(new FormControl('<script>'))).toEqual({ textoLivre: true });
    expect(validador(new FormControl('javascript:x'))).toEqual({ textoLivre: true });
  });
  it('data do lançamento: entre 01/01/2000 e 31/12 do ano seguinte', () => {
    expect(dataLancamentoValidador(new FormControl('2026-10-22'))).toBeNull();
    expect(dataLancamentoValidador(new FormControl('1999-12-31'))).toEqual({ dataLancamento: true });
    const anoMuitoFuturo = new Date().getFullYear() + 2;
    expect(dataLancamentoValidador(new FormControl(`${anoMuitoFuturo}-01-01`))).toEqual({ dataLancamento: true });
  });
  it('prazo da meta: opcional, mas precisa ser uma data futura', () => {
    expect(prazoMetaValidador(new FormControl(''))).toBeNull();
    const amanha = new Date(Date.now() + 86400000).toISOString().substring(0, 10);
    expect(prazoMetaValidador(new FormControl(amanha))).toBeNull();
    const ontem = new Date(Date.now() - 86400000).toISOString().substring(0, 10);
    expect(prazoMetaValidador(new FormControl(ontem))).toEqual({ prazoMeta: true });
  });
});
