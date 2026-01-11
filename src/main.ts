import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v2'); //Para que me salga el prefix antes de cualquir ruta ej localhost:3000/api/v2/pokemon
    new ValidationPipe({ 
    whitelist: true, 
    forbidNonWhitelisted: true, 
  }) 
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
