import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types, HydratedDocument } from 'mongoose';
import { Community } from './community.schema';
import { CreateCommunityDto, UpdateCommunityDto } from './community.dto';
import { Membership } from '../memberships/membership.schema';
import { UsersService } from '../users/users.module';
@Injectable()
export class CommunitiesService {
  constructor(@InjectModel(Community.name) private readonly communities: Model<Community>, @InjectModel(Membership.name) private readonly memberships: Model<Membership>, @InjectConnection() private readonly connection: Connection, private readonly users: UsersService) {}
  private response(c: HydratedDocument<Community>) { return { id: c.id as string, name: c.name, slug: c.slug, description: c.description, type: c.type, createdAt: c.createdAt }; }
  async findAll(search?: string) {
    const term = search?.trim();
    const escaped = term?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rows = await this.communities.find(escaped ? { name: { $regex: escaped, $options: 'i' } } : {}).sort({createdAt: 1, _id: 1}).exec();
    return rows.map(c => this.response(c));
  }
  async findOne(id: string) {
    const c = await this.communities.findById(id).exec();
    if (!c) throw new NotFoundException('Community not found');
    return this.response(c);
  }
  async create(dto: CreateCommunityDto, userId: string) {
    await this.users.findOne(userId);
    const slug = dto.name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    if (!slug) throw new BadRequestException('Name must contain letters or numbers');
    return this.connection.transaction(async session => {
      const [c] = await this.communities.create([{ name: dto.name, slug, description: dto.description, type: dto.type }], {session});
      await this.memberships.create([{userId: new Types.ObjectId(userId), communityId: c._id, role: 'admin'}], {session});
      return this.response(c);
    });
  }
  async update(id: string, dto: UpdateCommunityDto) {
    const changes: Record<string, string> = {};
    for (const key of ['name', 'description', 'type'] as const) {
      if (dto[key] === null) throw new BadRequestException('Null is not allowed');
      if (dto[key] !== undefined) changes[key] = dto[key]!;
    }
    if (changes.name !== undefined) {
      changes.slug = changes.name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
      if (!changes.slug) throw new BadRequestException('Name must contain letters or numbers');
    }
    const c = await this.communities.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true }).exec();
    if (!c) throw new NotFoundException('Community not found');
    return this.response(c);
  }
  async join(id: string, userId: string) {
    await this.findOne(id);
    await this.users.findOne(userId);
    return this.memberships.create({communityId: id, userId, role: 'member'});
  }
}
