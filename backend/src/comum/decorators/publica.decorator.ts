import { SetMetadata } from '@nestjs/common';

export const CHAVE_ROTA_PUBLICA = 'rotaPublica';

// Marca uma rota como pública, para o JwtAuthGuard pular a verificação do token
export const Publica = () => SetMetadata(CHAVE_ROTA_PUBLICA, true);
