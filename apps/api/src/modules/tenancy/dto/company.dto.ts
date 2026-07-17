import { IsIn, IsOptional, IsString, Length, MinLength } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @Length(3, 20)
  taxId!: string;

  @IsOptional()
  @IsString()
  @Length(3, 3)
  country?: string;
}

export class UpdateCompanyDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(3, 20)
  taxId?: string;

  @IsOptional()
  @IsString()
  @Length(3, 3)
  country?: string;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE'])
  status?: string;
}
