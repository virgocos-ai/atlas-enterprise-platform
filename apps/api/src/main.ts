import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpErrorFilter } from './common/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  app.use(helmet());
  app.enableCors({ origin: (config.get<string>('CORS_ORIGINS') ?? '').split(',').filter(Boolean), credentials: true });
  app.setGlobalPrefix(config.get<string>('API_PREFIX') ?? 'api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new HttpErrorFilter());
  const swaggerConfig = new DocumentBuilder().setTitle('ATLAS API').setDescription('API del núcleo SaaS').setVersion('0.1.0').addBearerAuth().addApiKey({type:'apiKey',name:'X-Tenant-ID',in:'header'}, 'tenant').build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));
  await app.listen(config.get<number>('PORT') ?? 3000, '0.0.0.0');
}
bootstrap();
