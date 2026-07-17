import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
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
  TypeOrmModule.forRootAsync({inject:[ConfigService],useFactory:(c:ConfigService)=>({type:'mysql',host:c.get('DB_HOST'),port:Number(c.get('DB_PORT')??3306),username:c.get('DB_USERNAME'),password:c.get('DB_PASSWORD'),database:c.get('DB_DATABASE'),autoLoadEntities:true,synchronize:false,logging:c.get('NODE_ENV')==='development'})}),
  HealthModule,AuthModule,TenancyModule,UsersModule,LicensingModule,AuditModule,ManufacturingModule
 ]
}) export class AppModule {}
