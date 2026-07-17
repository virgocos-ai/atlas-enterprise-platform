import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('password_reset_tokens')
@Index(['tenantId', 'userId'])
@Index(['tokenHash'], { unique: true })
export class PasswordResetToken extends BaseEntity {
  @Column({ name: 'tenant_id', type: 'char', length: 36 })
  tenantId!: string;

  @Column({ name: 'user_id', type: 'char', length: 36 })
  userId!: string;

  @Column({ name: 'token_hash', length: 255 })
  tokenHash!: string;

  @Column({ name: 'expires_at', type: 'datetime' })
  expiresAt!: Date;

  @Column({ name: 'used_at', type: 'datetime', nullable: true })
  usedAt?: Date | null;
}
