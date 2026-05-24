import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Coloque esta linha aqui para ativar o /api antes de todas as rotas!
  app.setGlobalPrefix('api');

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  });

  app.useGlobalPipes(new ValidationPipe());
  await app.listen(8001);
  console.log(`🚀 SIGME rodando em: http://localhost:8001/api`);
}
bootstrap();