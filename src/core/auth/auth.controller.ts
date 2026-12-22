import { Body, Controller, HttpCode, Post, Req, Res, ForbiddenException } from '@nestjs/common';
import { Request, Response, CookieOptions } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, EmptyDto } from './auth.dto';
import { Actor, CurrentUser, Public } from './auth.decorators';
const options: CookieOptions = { httpOnly: true, secure: process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test', sameSite: 'strict', path: '/api/auth' };
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private send(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    res.cookie('refreshToken', tokens.refreshToken, { ...options, maxAge: 7 * 86400000 });
    res.setHeader('Cache-Control', 'no-store');
    return { accessToken: tokens.accessToken };
  }
  @Public() @Post('register') async register(@Body() dto: RegisterDto, @Res({passthrough:true}) res: Response) { return this.send(res, await this.auth.register(dto)); }
  @Public() @Post('login') @HttpCode(200) async login(@Body() dto: LoginDto, @Res({passthrough:true}) res: Response) { return this.send(res, await this.auth.login(dto)); }
  @Public() @Post('refresh') @HttpCode(200) async refresh(@Req() req: Request, @Body() _dto: EmptyDto, @Res({passthrough:true}) res: Response) { if (req.get('sec-fetch-site') === 'cross-site') throw new ForbiddenException(); return this.send(res, await this.auth.refresh(req.cookies?.refreshToken)); }
  @Post('logout') @HttpCode(204) async logout(@CurrentUser() actor: Actor, @Body() _dto: EmptyDto, @Res({passthrough:true}) res: Response) { await this.auth.logout(actor.sub); res.clearCookie('refreshToken', options); }
}
