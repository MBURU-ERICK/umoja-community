import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunitiesModule } from './core/communities/communities.module';
import { UsersModule } from './core/users/users.module';
import { AuthModule } from "./core/auth/auth.module";
@Module({ imports: [MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/umoja?replicaSet=rs0&directConnection=true'), UsersModule, CommunitiesModule, AuthModule] })
export class AppModule {}
