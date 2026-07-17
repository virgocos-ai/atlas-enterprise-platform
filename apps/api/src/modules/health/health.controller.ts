import { Controller, Get, Version } from '@nestjs/common'; import { Public } from '../../common/public.decorator';
@Controller('health') export class HealthController { @Public() @Version('1') @Get() health(){return {status:'ok',service:'atlas-api',timestamp:new Date().toISOString()};} }
