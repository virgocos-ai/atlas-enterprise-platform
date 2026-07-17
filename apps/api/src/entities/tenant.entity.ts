import { Column, Entity, Index } from 'typeorm'; import { BaseEntity } from './base.entity';
@Entity('tenants') export class Tenant extends BaseEntity { @Index({unique:true}) @Column({length:80}) code!:string; @Column({length:160}) name!:string; @Column({length:20,default:'ACTIVE'}) status!:string; }
