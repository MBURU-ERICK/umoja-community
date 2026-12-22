import { Injectable, CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Membership } from '../memberships/membership.schema';
import { Community } from './community.schema';
@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, @InjectModel(Membership.name) private readonly memberships: Model<Membership>, @InjectModel(Community.name) private readonly communities: Model<Community>) {}
  async canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<string[]>('communityRoles', [ctx.getHandler(), ctx.getClass()]);
    if (!roles?.length) return true;
    const req = ctx.switchToHttp().getRequest();
    if (!req.user) throw new UnauthorizedException();
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) throw new BadRequestException('Invalid ObjectId');
    if (!await this.communities.exists({ _id: req.params.id })) throw new NotFoundException('Community not found');
    if (
      typeof req.user.sub !== 'string' ||
      !/^[a-f0-9]{24}$/i.test(req.user.sub)
    ) {
      throw new UnauthorizedException();
    }

    const membership = await this.memberships.findOne({
      communityId: new Types.ObjectId(req.params.id),
      userId: new Types.ObjectId(req.user.sub),
    }).exec();

    if (!membership || !roles.includes(membership.role)) {
      throw new ForbiddenException('Community role required');
    }
    return true;
  }
}
