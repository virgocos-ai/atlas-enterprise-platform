import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/permissions';
import { RequirePermissions } from '../../common/permissions.decorator';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private s: UsersService) {}

  @Version('1')
  @Get()
  @RequirePermissions(Permissions.UsersRead)
  list(@Headers('x-tenant-id') t: string) { return this.s.list(t); }

  @Version('1')
  @Post()
  @RequirePermissions(Permissions.UsersWrite)
  create(@Headers('x-tenant-id') t: string, @Body() dto: CreateUserDto) { return this.s.create(t, dto); }

  @Version('1')
  @Patch(':id')
  @RequirePermissions(Permissions.UsersWrite)
  update(@Headers('x-tenant-id') t: string, @Param('id') id: string, @Body() dto: UpdateUserDto) { return this.s.update(t, id, dto); }

  @Version('1')
  @Delete(':id')
  @RequirePermissions(Permissions.UsersWrite)
  delete(@Headers('x-tenant-id') t: string, @Param('id') id: string) { return this.s.delete(t, id); }
}
