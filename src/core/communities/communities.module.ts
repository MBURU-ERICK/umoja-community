import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { Community, CommunitySchema } from './community.schema';
import { UsersModule } from '../users/users.module';
import { MembershipsModule } from '../memberships/memberships.module';
@Module({ imports: [MongooseModule.forFeature([{name: Community.name, schema: CommunitySchema}]), UsersModule, MembershipsModule], controllers: [CommunitiesController], providers: [CommunitiesService] })
export class CommunitiesModule {}
