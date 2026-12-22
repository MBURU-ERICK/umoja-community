import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/user.schema';
import { jwtSecret } from './auth.config';
import { Actor } from './auth.decorators';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: jwtSecret(), algorithms: ['HS256'], issuer: 'umoja', audience: 'umoja-api', ignoreExpiration: false });
  }
  async validate(payload: Actor & { kind?: string }): Promise<Actor> {
    if (payload.kind !== 'access' || typeof payload.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(payload.sub)) throw new UnauthorizedException();
    const user = await this.users.findById(payload.sub).exec();
    if (!user) throw new UnauthorizedException();
    return { sub: user.id, role: user.role };
  }
}
