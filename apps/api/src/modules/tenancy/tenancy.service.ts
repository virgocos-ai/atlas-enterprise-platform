import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../../entities/tenant.entity';
import { Company } from '../../entities/company.entity';
import { Branch } from '../../entities/branch.entity';
import { CreateTenantDto, UpdateTenantDto } from './dto/tenant.dto';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';

@Injectable()
export class TenancyService {
  constructor(
    @InjectRepository(Tenant) private tenants: Repository<Tenant>,
    @InjectRepository(Company) private companies: Repository<Company>,
    @InjectRepository(Branch) private branches: Repository<Branch>,
  ) {}

  listTenants() { return this.tenants.find({ order: { name: 'ASC' } }); }
  createTenant(dto: CreateTenantDto) { return this.tenants.save(this.tenants.create({ ...dto, status: dto.status ?? 'ACTIVE' })); }
  async updateTenant(id: string, dto: UpdateTenantDto) {
    const tenant = await this.tenants.findOneBy({ id });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return this.tenants.save({ ...tenant, ...dto });
  }
  async deleteTenant(id: string) {
    const tenant = await this.updateTenant(id, { status: 'SUSPENDED' });
    return { deleted: true, tenant };
  }

  listCompanies(tenantId: string) { return this.companies.find({ where: { tenantId }, order: { name: 'ASC' } }); }
  createCompany(tenantId: string, dto: CreateCompanyDto) {
    return this.companies.save(this.companies.create({ tenantId, ...dto, country: dto.country ?? 'MEX', status: 'ACTIVE' }));
  }
  async updateCompany(tenantId: string, id: string, dto: UpdateCompanyDto) {
    const company = await this.companies.findOneBy({ tenantId, id });
    if (!company) throw new NotFoundException('Company not found');
    return this.companies.save({ ...company, ...dto });
  }
  async deleteCompany(tenantId: string, id: string) {
    const company = await this.updateCompany(tenantId, id, { status: 'INACTIVE' });
    return { deleted: true, company };
  }

  listBranches(tenantId: string) { return this.branches.find({ where: { tenantId }, order: { name: 'ASC' } }); }
  createBranch(tenantId: string, dto: CreateBranchDto) {
    return this.branches.save(this.branches.create({ tenantId, ...dto, status: 'ACTIVE' }));
  }
  async updateBranch(tenantId: string, id: string, dto: UpdateBranchDto) {
    const branch = await this.branches.findOneBy({ tenantId, id });
    if (!branch) throw new NotFoundException('Branch not found');
    return this.branches.save({ ...branch, ...dto });
  }
  async deleteBranch(tenantId: string, id: string) {
    const branch = await this.updateBranch(tenantId, id, { status: 'INACTIVE' });
    return { deleted: true, branch };
  }
}
