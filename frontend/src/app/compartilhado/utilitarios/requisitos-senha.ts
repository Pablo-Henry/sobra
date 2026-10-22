// Checa cada requisito de senha em separado, para mostrar a lista com check/xis (seção 7.3).
export interface RequisitosSenha {
  tamanho: boolean;
  letra: boolean;
  numero: boolean;
  caractereEspecial: boolean;
}

export function calcularRequisitosSenha(senha: string): RequisitosSenha {
  const valor = senha || '';
  return {
    tamanho: valor.length >= 8 && valor.length <= 16 && !/\s/.test(valor),
    letra: /[A-Za-z]/.test(valor),
    numero: /\d/.test(valor),
    caractereEspecial: /[^A-Za-z\d\s]/.test(valor),
  };
}
