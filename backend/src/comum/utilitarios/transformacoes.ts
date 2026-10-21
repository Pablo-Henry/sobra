// Tira espaços extras das pontas e reduz espaços duplos a um só
export function limparEspacos(valor: unknown): unknown {
  if (typeof valor !== 'string') {
    return valor;
  }
  return valor.trim().replace(/\s+/g, ' ');
}

// Deixa só os números, removendo pontos, traços e parênteses
export function somenteDigitos(valor: unknown): unknown {
  if (typeof valor !== 'string') {
    return valor;
  }
  return valor.replace(/\D/g, '');
}
