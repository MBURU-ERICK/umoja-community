import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const db = app.get<Connection>(getConnectionToken());
  for (const model of Object.values(db.models)) await model.init();
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
