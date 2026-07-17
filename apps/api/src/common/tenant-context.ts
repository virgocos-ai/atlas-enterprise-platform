import { AsyncLocalStorage } from 'node:async_hooks';
export interface TenantStore { tenantId: string; userId?: string; }
export const tenantStorage = new AsyncLocalStorage<TenantStore>();
export const currentTenantId = (): string => { const id=tenantStorage.getStore()?.tenantId; if(!id) throw new Error('Tenant context unavailable'); return id; };
