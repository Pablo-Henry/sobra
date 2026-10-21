import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';

async function iniciar() {
  const app = await NestFactory.create(AppModule);
  configurarApp(app);

  const configuracaoSwagger = new DocumentBuilder()
    .setTitle('Sobra API')
    .setDescription('API de controle de entradas e saídas. Valores em centavos inteiros.')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const documento = SwaggerModule.createDocument(app, configuracaoSwagger);
  SwaggerModule.setup('api/docs', app, documento, { jsonDocumentUrl: 'api/docs-json' });

  await app.listen(Number(process.env.PORTA) || 3000);
}
iniciar();
