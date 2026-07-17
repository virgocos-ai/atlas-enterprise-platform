import { IsEmail, IsString, IsUUID, MinLength } from 'class-validator';

export class RequestPasswordResetDto {
  @IsUUID()
  tenantId!: string;

  @IsEmail()
  email!: string;
}

export class CompletePasswordResetDto {
  @IsString()
  @MinLength(32)
  token!: string;

  @IsString()
  @MinLength(12)
  newPassword!: string;
}
