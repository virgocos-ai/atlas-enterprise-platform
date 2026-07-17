import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateRuntimeConfig } from './config/env.validation';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenancyModule } from './modules/tenancy/tenancy.module';
import { UsersModule } from './modules/users/users.module';
import { LicensingModule } from './modules/licensing/licensing.module';
import { AuditModule } from './modules/audit/audit.module';
import { ManufacturingModule } from './modules/manufacturing/manufacturing.module';

@Module({
 imports:[
  ConfigModule.forRoot({isGlobal:true, envFilePath:['../../.env','.env']}),
  ThrottlerModule.forRootAsync({inject:[ConfigService],useFactory:(c:ConfigService)=>[{ttl:Number(c.get('THROTTLE_TTL_MS')??60000),limit:Number(c.get('THROTTLE_LIMIT')??120)}]}),
  TypeOrmModule.forRootAsync({inject:[ConfigService],useFactory:(c:ConfigService)=>{validateRuntimeConfig(c); return {type:'mysql',host:c.get('DB_HOST'),port:Number(c.get('DB_PORT')??3306),username:c.get('DB_USERNAME'),password:c.get('DB_PASSWORD'),database:c.get('DB_DATABASE'),autoLoadEntities:true,synchronize:false,logging:c.get('NODE_ENV')==='development',retryAttempts:Number(c.get('DB_RETRY_ATTEMPTS')??3),retryDelay:Number(c.get('DB_RETRY_DELAY_MS')??1000)};}}),
  HealthModule,AuthModule,TenancyModule,UsersModule,LicensingModule,AuditModule,ManufacturingModule
 ],
 providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]
}) export class AppModule {}
