import { REGEX_CARACTERES_PROIBIDOS, REGEX_NOME, REGEX_SENHA, telefoneValido } from './regras';

describe('regras', () => {
  it('senha forte', () => {
    expect(REGEX_SENHA.test('Abc123!@')).toBe(true);
    expect(REGEX_SENHA.test('Sobra@2026')).toBe(true);
    expect(REGEX_SENHA.test('abcdefgh')).toBe(false);
    expect(REGEX_SENHA.test('12345678')).toBe(false);
    expect(REGEX_SENHA.test('Abc12345')).toBe(false);
    expect(REGEX_SENHA.test('Ab1!')).toBe(false);
    expect(REGEX_SENHA.test('Abc123!@Abc123!@x')).toBe(false);
    expect(REGEX_SENHA.test('Abc 123!')).toBe(false);
  });
  it('nome só com letras e espaços', () => {
    expect(REGEX_NOME.test('Maria Souza')).toBe(true);
    expect(REGEX_NOME.test('João Conceição')).toBe(true);
    expect(REGEX_NOME.test('Ma')).toBe(false);
    expect(REGEX_NOME.test('Maria2')).toBe(false);
    expect(REGEX_NOME.test('<b>Maria</b>')).toBe(false);
  });
  it('telefone fixo e celular', () => {
    expect(telefoneValido('1133334444')).toBe(true);
    expect(telefoneValido('11912345678')).toBe(true);
    expect(telefoneValido('11812345678')).toBe(false);
    expect(telefoneValido('0933334444')).toBe(false);
    expect(telefoneValido('113333444')).toBe(false);
  });
  it('detecta caracteres proibidos', () => {
    expect(REGEX_CARACTERES_PROIBIDOS.test('<script>')).toBe(true);
    expect(REGEX_CARACTERES_PROIBIDOS.test('JavaScript:alert(1)')).toBe(true);
    expect(REGEX_CARACTERES_PROIBIDOS.test('Mercado do mês')).toBe(false);
  });
});
