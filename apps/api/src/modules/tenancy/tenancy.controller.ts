import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/permissions';
import { RequirePermissions } from '../../common/permissions.decorator';
import { TenancyService } from './tenancy.service';
import { CreateTenantDto, UpdateTenantDto } from './dto/tenant.dto';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';

@ApiTags('tenancy')
@ApiBearerAuth()
@Controller()
export class TenancyController {
  constructor(private s: TenancyService) {}

  @Version('1') @Get('tenants') @RequirePermissions(Permissions.TenantsRead) tenants() { return this.s.listTenants(); }
  @Version('1') @Post('tenants') @RequirePermissions(Permissions.TenantsWrite) createTenant(@Body() dto: CreateTenantDto) { return this.s.createTenant(dto); }
  @Version('1') @Patch('tenants/:id') @RequirePermissions(Permissions.TenantsWrite) updateTenant(@Param('id') id: string, @Body() dto: UpdateTenantDto) { return this.s.updateTenant(id, dto); }
  @Version('1') @Delete('tenants/:id') @RequirePermissions(Permissions.TenantsWrite) deleteTenant(@Param('id') id: string) { return this.s.deleteTenant(id); }

  @Version('1') @Get('companies') @RequirePermissions(Permissions.CompaniesRead) companies(@Headers('x-tenant-id') t: string) { return this.s.listCompanies(t); }
  @Version('1') @Post('companies') @RequirePermissions(Permissions.CompaniesWrite) createCompany(@Headers('x-tenant-id') t: string, @Body() dto: CreateCompanyDto) { return this.s.createCompany(t, dto); }
  @Version('1') @Patch('companies/:id') @RequirePermissions(Permissions.CompaniesWrite) updateCompany(@Headers('x-tenant-id') t: string, @Param('id') id: string, @Body() dto: UpdateCompanyDto) { return this.s.updateCompany(t, id, dto); }
  @Version('1') @Delete('companies/:id') @RequirePermissions(Permissions.CompaniesWrite) deleteCompany(@Headers('x-tenant-id') t: string, @Param('id') id: string) { return this.s.deleteCompany(t, id); }

  @Version('1') @Get('branches') @RequirePermissions(Permissions.BranchesRead) branches(@Headers('x-tenant-id') t: string) { return this.s.listBranches(t); }
  @Version('1') @Post('branches') @RequirePermissions(Permissions.BranchesWrite) createBranch(@Headers('x-tenant-id') t: string, @Body() dto: CreateBranchDto) { return this.s.createBranch(t, dto); }
  @Version('1') @Patch('branches/:id') @RequirePermissions(Permissions.BranchesWrite) updateBranch(@Headers('x-tenant-id') t: string, @Param('id') id: string, @Body() dto: UpdateBranchDto) { return this.s.updateBranch(t, id, dto); }
  @Version('1') @Delete('branches/:id') @RequirePermissions(Permissions.BranchesWrite) deleteBranch(@Headers('x-tenant-id') t: string, @Param('id') id: string) { return this.s.deleteBranch(t, id); }
}
