import { Body, Controller, Post, Req, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { LogoutDto } from './dto/logout.dto';
import { CompletePasswordResetDto, RequestPasswordResetDto } from './dto/password-reset.dto';
import { VerifyMfaDto } from './dto/mfa.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private s: AuthService) {}

  @Public()
  @Version('1')
  @Post('login')
  login(@Body() dto: LoginDto, @Req() req: any) {
    return this.s.login(dto, { ip: req.ip, userAgent: req.header('user-agent') });
  }

  @Public()
  @Version('1')
  @Post('refresh')
  refresh(@Body() dto: RefreshDto, @Req() req: any) {
    return this.s.refresh(dto.refreshToken, { ip: req.ip, userAgent: req.header('user-agent') });
  }

  @ApiBearerAuth()
  @Version('1')
  @Post('logout')
  logout(@Body() dto: LogoutDto, @Req() req: any) {
    return this.s.logout(req.user.id, req.user.tenantId, dto.refreshToken);
  }

  @Public()
  @Version('1')
  @Post('password/forgot')
  forgot(@Body() dto: RequestPasswordResetDto) {
    return this.s.requestPasswordReset(dto.tenantId, dto.email);
  }

  @Public()
  @Version('1')
  @Post('password/reset')
  reset(@Body() dto: CompletePasswordResetDto) {
    return this.s.completePasswordReset(dto.token, dto.newPassword);
  }

  @ApiBearerAuth()
  @Version('1')
  @Post('mfa/setup')
  setupMfa(@Req() req: any) {
    return this.s.setupMfa(req.user.id, req.user.tenantId);
  }

  @ApiBearerAuth()
  @Version('1')
  @Post('mfa/enable')
  enableMfa(@Body() dto: VerifyMfaDto, @Req() req: any) {
    return this.s.enableMfa(req.user.id, req.user.tenantId, dto.code);
  }

  @ApiBearerAuth()
  @Version('1')
  @Post('mfa/disable')
  disableMfa(@Body() dto: VerifyMfaDto, @Req() req: any) {
    return this.s.disableMfa(req.user.id, req.user.tenantId, dto.code);
  }
}
