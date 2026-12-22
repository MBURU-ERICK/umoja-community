import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { jwtSecret } from './auth.config';
@Module({ imports: [UsersModule, PassportModule, JwtModule.registerAsync({ useFactory: () => ({ secret: jwtSecret(), signOptions: { expiresIn: 900, issuer: 'umoja', algorithm: 'HS256' } }) })], controllers: [AuthController], providers: [AuthService, JwtStrategy, { provide: APP_GUARD, useClass: JwtAuthGuard }] })
export class AuthModule {}
