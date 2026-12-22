import { Body, Controller, Get, Param, Post, Patch, Query, UseGuards } from '@nestjs/common';
import { ObjectIdPipe } from '../../common/object-id.pipe';
import { JoinCommunityDto } from '../memberships/membership.dto';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto, SearchCommunitiesDto, UpdateCommunityDto } from './community.dto';
import { Actor, CurrentUser, CommunityRoles } from '../auth/auth.decorators';
import { CommunityRolesGuard } from './community-roles.guard';
@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}
  @Get() findAll(@Query() query: SearchCommunitiesDto) { return this.communitiesService.findAll(query.search); }
  @Get(':id') findOne(@Param('id', ObjectIdPipe) id: string) { return this.communitiesService.findOne(id); }
  @Post(':id/members') join(@Param('id', ObjectIdPipe) id: string, @Body() _dto: JoinCommunityDto, @CurrentUser() actor: Actor) { return this.communitiesService.join(id, actor.sub); }
  @Post() create(@Body() dto: CreateCommunityDto, @CurrentUser() actor: Actor) { return this.communitiesService.create(dto, actor.sub); }
  @Patch(':id') @UseGuards(CommunityRolesGuard) @CommunityRoles('admin') update(@Param('id', ObjectIdPipe) id: string, @Body() dto: UpdateCommunityDto) { return this.communitiesService.update(id, dto); }
}
