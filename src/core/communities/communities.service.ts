import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Community } from './community';
import { CreateCommunityDto } from './community.dto';

@Injectable()
export class CommunitiesService {
  private readonly communities: Community[] = [];

  async findAll(search?: string): Promise<Community[]> {
    const term = search?.trim().toLowerCase() ?? '';
    return this.communities.filter(c => c.name.toLowerCase().includes(term)).map(c => ({ ...c }));
  }

  async findOne(id: string): Promise<Community> {
    const community = this.communities.find(c => c.id === id);
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return { ...community };
  }

  async create(dto: CreateCommunityDto): Promise<Community> {
    const community: Community = {
      id: randomUUID(), name: dto.name, description: dto.description,
      type: dto.type, createdAt: new Date().toISOString(),
    };
    this.communities.push(community);
    return { ...community };
  }
}
