import { ValidationError } from 'class-validator';
import { ErroDeCampo, ExcecaoApi } from './excecao-api';

// Transforma os erros do class-validator no formato padrão (§9.2)
export function fabricaErrosValidacao(errosValidacao: ValidationError[]): ExcecaoApi {
  const erros: ErroDeCampo[] = [];
  let temHtml = false;

  for (const erro of errosValidacao) {
    const restricoes = erro.constraints || {};
    if (restricoes.semHtml) {
      temHtml = true;
    }
    const mensagens = Object.values(restricoes);
    if (mensagens.length > 0) {
      erros.push({ campo: erro.property, mensagem: mensagens[0] });
    }
  }

  if (temHtml) {
    return new ExcecaoApi(400, 'CONTEUDO_NAO_PERMITIDO', erros);
  }
  return new ExcecaoApi(400, 'VALIDACAO_FALHOU', erros);
}
