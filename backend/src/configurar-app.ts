import { INestApplication, ValidationPipe } from '@nestjs/common';
import { FiltroExcecoes } from './comum/filtros/filtro-excecoes.filter';
import { fabricaErrosValidacao } from './comum/fabrica-erros-validacao';

export function configurarApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: process.env.ORIGEM_FRONTEND });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: fabricaErrosValidacao,
    }),
  );
  app.useGlobalFilters(new FiltroExcecoes());
}
