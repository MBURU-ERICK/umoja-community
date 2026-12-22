import { DuplicateFilter } from "./common/duplicate.filter";
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from "cookie-parser";
export function configureApp(app: INestApplication): void {
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new DuplicateFilter());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
}
