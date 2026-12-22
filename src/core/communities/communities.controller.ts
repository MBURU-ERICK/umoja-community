import { ObjectIdPipe } from "../../common/object-id.pipe";
import { JoinCommunityDto } from "../memberships/membership.dto";
import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto, SearchCommunitiesDto } from './community.dto';
@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}
  @Get()
  findAll(@Query() query: SearchCommunitiesDto) {
    return this.communitiesService.findAll(query.search);
  }
  @Get(':id')
  findOne(@Param('id', ObjectIdPipe) id: string) {
    return this.communitiesService.findOne(id);
  }
  @Post(":id/members")
  join(@Param("id", ObjectIdPipe) id: string, @Body() dto: JoinCommunityDto) { return this.communitiesService.join(id, dto.userId); }
  @Post()
  create(@Body() dto: CreateCommunityDto) {
    return this.communitiesService.create(dto);
  }
}
