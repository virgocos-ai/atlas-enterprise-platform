import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { authenticator } from 'otplib';
import { randomBytes, createHash } from 'crypto';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../entities/user.entity';
import { UserSession } from '../../entities/session.entity';
import { PasswordResetToken } from '../../entities/password-reset.entity';
import { LoginDto } from './dto/login.dto';

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');
const randomToken = (): string => randomBytes(48).toString('base64url');

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(UserSession) private sessions: Repository<UserSession>,
    @InjectRepository(PasswordResetToken) private resets: Repository<PasswordResetToken>,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async login(dto: LoginDto, meta?: { ip?: string; userAgent?: string }) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .addSelect('u.mfaSecret')
      .where('u.tenantId=:tenantId AND u.email=:email', {
        tenantId: dto.tenantId,
        email: dto.email.toLowerCase(),
      })
      .getOne();

    if (!user || user.status !== 'ACTIVE' || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.mfaEnabled) {
      if (!dto.mfaCode || !user.mfaSecret || !authenticator.verify({ token: dto.mfaCode, secret: user.mfaSecret })) {
        throw new UnauthorizedException('Invalid MFA code');
      }
    }

    user.lastLoginAt = new Date();
    await this.users.save(user);
    return this.issueTokens(user, meta);
  }

  async refresh(refreshToken: string, meta?: { ip?: string; userAgent?: string }) {
    const session = await this.sessions.findOneBy({ refreshTokenHash: hashToken(refreshToken) });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.users.findOneBy({ id: session.userId, tenantId: session.tenantId, status: 'ACTIVE' });
    if (!user) throw new UnauthorizedException('Invalid refresh token');

    session.revokedAt = new Date();
    const tokens = await this.issueTokens(user, meta);
    session.replacedBySessionId = tokens.sessionId;
    await this.sessions.save(session);
    return tokens;
  }

  async logout(userId: string, tenantId: string, refreshToken?: string) {
    const where = refreshToken ? { refreshTokenHash: hashToken(refreshToken), tenantId, userId } : { tenantId, userId };
    const sessions = await this.sessions.find({ where } as any);
    await this.sessions.save(sessions.map((s) => ({ ...s, revokedAt: s.revokedAt ?? new Date() })));
    return { revoked: sessions.length };
  }

  async requestPasswordReset(tenantId: string, email: string) {
    const user = await this.users.findOneBy({ tenantId, email: email.toLowerCase(), status: 'ACTIVE' });
    if (!user) return { accepted: true };

    const token = randomToken();
    await this.resets.save(
      this.resets.create({
        tenantId,
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 1000 * 60 * 30),
      }),
    );

    return {
      accepted: true,
      resetToken: this.config.get('NODE_ENV') === 'production' ? undefined : token,
    };
  }

  async completePasswordReset(token: string, newPassword: string) {
    const reset = await this.resets.findOneBy({ tokenHash: hashToken(token) });
    if (!reset || reset.usedAt || reset.expiresAt <= new Date()) throw new UnauthorizedException('Invalid reset token');

    const user = await this.users.findOneBy({ id: reset.userId, tenantId: reset.tenantId });
    if (!user) throw new UnauthorizedException('Invalid reset token');

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    reset.usedAt = new Date();
    await this.users.save(user);
    await this.resets.save(reset);
    await this.logout(user.id, user.tenantId);
    return { changed: true };
  }

  async setupMfa(userId: string, tenantId: string) {
    const user = await this.users.findOneByOrFail({ id: userId, tenantId });
    const secret = authenticator.generateSecret();
    user.mfaSecret = secret;
    user.mfaEnabled = false;
    await this.users.save(user);
    return { secret, otpauthUrl: authenticator.keyuri(user.email, 'ATLAS Enterprise Platform', secret) };
  }

  async enableMfa(userId: string, tenantId: string, code: string) {
    const user = await this.users.createQueryBuilder('u').addSelect('u.mfaSecret').where({ id: userId, tenantId }).getOneOrFail();
    if (!user.mfaSecret || !authenticator.verify({ token: code, secret: user.mfaSecret })) {
      throw new UnauthorizedException('Invalid MFA code');
    }
    user.mfaEnabled = true;
    await this.users.save(user);
    return { enabled: true };
  }

  async disableMfa(userId: string, tenantId: string, code: string) {
    const user = await this.users.createQueryBuilder('u').addSelect('u.mfaSecret').where({ id: userId, tenantId }).getOneOrFail();
    if (!user.mfaSecret || !authenticator.verify({ token: code, secret: user.mfaSecret })) {
      throw new UnauthorizedException('Invalid MFA code');
    }
    user.mfaEnabled = false;
    user.mfaSecret = null;
    await this.users.save(user);
    return { enabled: false };
  }

  private async issueTokens(user: User, meta?: { ip?: string; userAgent?: string }) {
    const payload = {
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions ?? [],
    };
    const refreshToken = randomToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
    const session = await this.sessions.save(
      this.sessions.create({
        tenantId: user.tenantId,
        userId: user.id,
        refreshTokenHash: hashToken(refreshToken),
        userAgent: meta?.userAgent?.slice(0, 255),
        ipAddress: meta?.ip,
        expiresAt,
      }),
    );

    return {
      accessToken: await this.jwt.signAsync(payload),
      refreshToken,
      sessionId: session.id,
      tokenType: 'Bearer',
      expiresIn: 900,
      user: { id: user.id, email: user.email, fullName: user.fullName, roles: user.roles, permissions: user.permissions ?? [] },
    };
  }
}
