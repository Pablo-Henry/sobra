import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Entrega o id do usuário logado, que vem do token (nunca do body)
export const UsuarioAtual = createParamDecorator((_dado: unknown, contexto: ExecutionContext) => {
  const requisicao = contexto.switchToHttp().getRequest();
  return requisicao.user.usuarioId as string;
});
