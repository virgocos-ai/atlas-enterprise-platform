import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../entities/user.entity';
import { LicensingService } from '../licensing/licensing.service';
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    private licensing: LicensingService,
  ) {}

  list(tenantId: string) {
    return this.repo.find({
      where: { tenantId },
      select: {
        id: true,
        tenantId: true,
        email: true,
        fullName: true,
        roles: true,
        permissions: true,
        status: true,
        mfaEnabled: true,
        createdAt: true,
        updatedAt: true,
      },
      order: { fullName: 'ASC' },
    });
  }

  async create(tenantId: string, dto: CreateUserDto) {
    await this.licensing.assertUserCapacity(tenantId);
    return this.repo.save(
      this.repo.create({
        tenantId,
        email: dto.email.toLowerCase(),
        fullName: dto.fullName,
        passwordHash: await bcrypt.hash(dto.password, 12),
        roles: dto.roles,
        permissions: dto.permissions ?? [],
        status: 'ACTIVE',
      }),
    );
  }

  async update(tenantId: string, id: string, dto: UpdateUserDto) {
    const user = await this.repo.createQueryBuilder('u').addSelect('u.passwordHash').where({ tenantId, id }).getOne();
    if (!user) throw new NotFoundException('User not found');

    if (dto.status === 'ACTIVE' && user.status !== 'ACTIVE') {
      await this.licensing.assertUserCapacity(tenantId);
    }

    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 12);
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.roles !== undefined) user.roles = dto.roles;
    if (dto.permissions !== undefined) user.permissions = dto.permissions;
    if (dto.status !== undefined) user.status = dto.status;

    return this.repo.save(user);
  }

  async delete(tenantId: string, id: string) {
    const user = await this.update(tenantId, id, { status: 'INACTIVE' });
    return { deleted: true, user };
  }
}
