import { IsIn, IsOptional, IsString, IsUUID, Length, MinLength } from 'class-validator';

export class CreateBranchDto {
  @IsUUID()
  companyId!: string;

  @IsString()
  @Length(2, 40)
  code!: string;

  @IsString()
  @MinLength(2)
  name!: string;
}

export class UpdateBranchDto {
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @IsOptional()
  @IsString()
  @Length(2, 40)
  code?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE'])
  status?: string;
}
