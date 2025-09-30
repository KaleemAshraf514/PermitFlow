import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { json, urlencoded } from 'express'; // <-- Import this

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.use(json({ limit: '50mb' })); // <-- Add this
  app.use(urlencoded({ extended: true, limit: '50mb' })); // <-- Add this
  
  app.enableCors();
  await app.listen(3001);
}
bootstrap();