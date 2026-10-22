import { FormControl, FormGroup } from '@angular/forms';
import { cpfValidador } from './cpf.validador';
import { senhaForteValidador } from './senha-forte.validador';
import { telefoneValidador } from './telefone.validador';
import { idadeValidador } from './idade.validador';
import { senhasIguaisValidador } from './senhas-iguais.validador';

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
});
