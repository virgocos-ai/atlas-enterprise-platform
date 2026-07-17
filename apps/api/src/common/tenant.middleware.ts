import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { validate as isUuid } from 'uuid';
import { tenantStorage } from './tenant-context';
@Injectable() export class TenantMiddleware implements NestMiddleware {
 use(req:Request,_res:Response,next:NextFunction):void { const tenantId=String(req.header('X-Tenant-ID')??''); if(!tenantId||!isUuid(tenantId)) throw new BadRequestException('X-Tenant-ID válido es obligatorio'); tenantStorage.run({tenantId},next); }
}
