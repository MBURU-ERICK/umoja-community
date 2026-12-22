import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
export const Public = () => SetMetadata('public', true);
export interface Actor { sub: string; role: string }
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Actor => ctx.switchToHttp().getRequest().user);
export const CommunityRoles = (...roles: ('admin'|'member')[]) => SetMetadata('communityRoles', roles);
