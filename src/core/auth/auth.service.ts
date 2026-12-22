import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';
import { User } from '../users/user.schema';
import { RegisterDto, LoginDto } from './auth.dto';
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>, private readonly jwt: JwtService) {}
  private checkPassword(password: string) { if (Buffer.byteLength(password, 'utf8') > 72) throw new BadRequestException('Password exceeds bcrypt 72-byte limit'); }
  async register(dto: RegisterDto) {
    const { password, ...data } = dto; this.checkPassword(password);
    const user = await this.users.create({ ...data, passwordHash: await hash(password, 12), role: 'member' });
    return this.issue(user.id, user.role);
  }
  async login(dto: LoginDto) {
    this.checkPassword(dto.password);
    const user = await this.users.findOne({ email: dto.email.trim().toLowerCase() }).select('+passwordHash').exec();
    if (!user?.passwordHash || !await compare(dto.password, user.passwordHash)) throw new UnauthorizedException('Invalid credentials');
    return this.issue(user.id, user.role);
  }
  private async issue(id: string, role: string, previous?: string) {
    const refreshToken = await this.jwt.signAsync({ sub: id, kind: 'refresh', jti: randomBytes(32).toString('hex') }, { expiresIn: '7d', audience: 'umoja-refresh' });
    const accessToken = await this.jwt.signAsync({ sub: id, role, kind: 'access' }, { expiresIn: '15m', audience: 'umoja-api' });
    const result = await this.users.updateOne({ _id: id, ...(previous ? { refreshTokenHash: previous } : {}) }, { $set: { refreshTokenHash: digest(refreshToken) } });
    if (!result.matchedCount) throw new UnauthorizedException('Invalid or rotated refresh token');
    return { accessToken, refreshToken };
  }
  async refresh(token: unknown) {
    if (typeof token !== 'string') throw new UnauthorizedException();
    let payload: { sub: string; kind: string };
    try { payload = await this.jwt.verifyAsync(token, { audience: 'umoja-refresh', issuer: 'umoja', algorithms: ['HS256'] }); } catch { throw new UnauthorizedException('Invalid refresh token'); }
    if (payload.kind !== 'refresh' || typeof payload.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(payload.sub)) throw new UnauthorizedException();
    const user = await this.users.findOne({ _id: payload.sub, refreshTokenHash: digest(token) }).exec();
    if (!user) throw new UnauthorizedException('Invalid or rotated refresh token');
    return this.issue(user.id, user.role, digest(token));
  }
  async logout(id: string) { await this.users.updateOne({ _id: id }, { $unset: { refreshTokenHash: 1 } }); }
}
