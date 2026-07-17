import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { License } from '../../entities/license.entity';
import { User } from '../../entities/user.entity';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class LicensingService {
  constructor(
    @InjectRepository(License) private licenses: Repository<License>,
    @InjectRepository(User) private users: Repository<User>,
    @Optional() private audit?: AuditService,
  ) {}

  async get(tenantId: string): Promise<License> {
    const license = await this.licenses.findOneBy({ tenantId });
    if (!license) {
      throw new HttpException('License is not configured', HttpStatus.PAYMENT_REQUIRED);
    }
    return license;
  }

  async assertUserCapacity(tenantId: string): Promise<void> {
    const license = await this.get(tenantId);
    if (license.status !== 'ACTIVE' || license.validUntil < new Date()) {
      throw new HttpException('License is expired or suspended', HttpStatus.PAYMENT_REQUIRED);
    }

    const active = await this.users.countBy({ tenantId, status: 'ACTIVE' });
    if (active >= license.maxActiveUsers) {
      await this.audit?.write({
        tenantId,
        action: 'LICENSE_LIMIT_REACHED',
        entityType: 'license',
        entityId: license.id,
        payload: { active, limit: license.maxActiveUsers },
      });
      throw new ConflictException({
        code: 'LICENSE_LIMIT_REACHED',
        message: `Active user limit of ${license.maxActiveUsers} reached`,
        usage: { active, limit: license.maxActiveUsers },
      });
    }
  }

  async usage(tenantId: string): Promise<{
    plan: string;
    status: string;
    validUntil: Date;
    modules: string[];
    users: { active: number; limit: number; available: number };
  }> {
    const license = await this.get(tenantId);
    const active = await this.users.countBy({ tenantId, status: 'ACTIVE' });

    return {
      plan: license.plan,
      status: license.status,
      validUntil: license.validUntil,
      modules: license.modules,
      users: {
        active,
        limit: license.maxActiveUsers,
        available: Math.max(0, license.maxActiveUsers - active),
      },
    };
  }
}
