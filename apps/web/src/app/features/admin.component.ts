import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';

type Tab = 'users' | 'companies' | 'branches' | 'tenants' | 'security' | 'audit';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="shell">
    <aside>
      <div class="brand">ATLAS<span>Enterprise</span></div>
      <nav>
        <button [class.active]="tab==='users'" (click)="tab='users'">Usuarios</button>
        <button [class.active]="tab==='companies'" (click)="tab='companies'">Empresas</button>
        <button [class.active]="tab==='branches'" (click)="tab='branches'">Sucursales</button>
        <button [class.active]="tab==='tenants'" (click)="tab='tenants'">Tenants</button>
        <button [class.active]="tab==='security'" (click)="tab='security'">Seguridad</button>
        <button [class.active]="tab==='audit'" (click)="tab='audit'">Auditoria</button>
      </nav>
      <button class="ghost" (click)="logout()">Cerrar sesion</button>
    </aside>
    <main>
      <header><div><p class="eyebrow">ADMINISTRACION</p><h1>{{title}}</h1></div><span class="badge">{{license?.users?.active ?? 0}} / {{license?.users?.limit ?? 0}} usuarios</span></header>
      <p class="error" *ngIf="error">{{error}}</p>
      <section *ngIf="tab==='users'" class="panel">
        <form (ngSubmit)="createUser()" class="inline-form">
          <input placeholder="Nombre" name="userName" [(ngModel)]="userForm.fullName">
          <input placeholder="Email" name="userEmail" [(ngModel)]="userForm.email">
          <input placeholder="Password" type="password" name="userPassword" [(ngModel)]="userForm.password">
          <input placeholder="Roles" name="userRoles" [(ngModel)]="userForm.roles">
          <button>Crear</button>
        </form>
        <table><tr><th>Nombre</th><th>Email</th><th>Roles</th><th>Estado</th><th></th></tr><tr *ngFor="let u of users"><td>{{u.fullName}}</td><td>{{u.email}}</td><td>{{u.roles}}</td><td>{{u.status}}</td><td><button (click)="deactivateUser(u)">Desactivar</button></td></tr></table>
      </section>
      <section *ngIf="tab==='companies'" class="panel"><form (ngSubmit)="createCompany()" class="inline-form"><input placeholder="Empresa" name="companyName" [(ngModel)]="companyForm.name"><input placeholder="Tax ID" name="taxId" [(ngModel)]="companyForm.taxId"><button>Crear</button></form><table><tr><th>Nombre</th><th>Tax ID</th><th>Estado</th></tr><tr *ngFor="let c of companies"><td>{{c.name}}</td><td>{{c.taxId}}</td><td>{{c.status}}</td></tr></table></section>
      <section *ngIf="tab==='branches'" class="panel"><form (ngSubmit)="createBranch()" class="inline-form"><select name="branchCompany" [(ngModel)]="branchForm.companyId"><option *ngFor="let c of companies" [value]="c.id">{{c.name}}</option></select><input placeholder="Codigo" name="branchCode" [(ngModel)]="branchForm.code"><input placeholder="Sucursal" name="branchName" [(ngModel)]="branchForm.name"><button>Crear</button></form><table><tr><th>Codigo</th><th>Nombre</th><th>Empresa</th><th>Estado</th></tr><tr *ngFor="let b of branches"><td>{{b.code}}</td><td>{{b.name}}</td><td>{{b.companyId}}</td><td>{{b.status}}</td></tr></table></section>
      <section *ngIf="tab==='tenants'" class="panel"><form (ngSubmit)="createTenant()" class="inline-form"><input placeholder="Codigo" name="tenantCode" [(ngModel)]="tenantForm.code"><input placeholder="Nombre" name="tenantName" [(ngModel)]="tenantForm.name"><button>Crear</button></form><table><tr><th>Codigo</th><th>Nombre</th><th>Estado</th></tr><tr *ngFor="let t of tenants"><td>{{t.code}}</td><td>{{t.name}}</td><td>{{t.status}}</td></tr></table></section>
      <section *ngIf="tab==='security'" class="panel"><div class="grid"><article><span>MFA</span><button (click)="setupMfa()">Generar secreto TOTP</button><code>{{mfa?.secret}}</code></article><article><span>Activar MFA</span><input placeholder="Codigo TOTP" [(ngModel)]="mfaCode"><button (click)="enableMfa()">Activar</button></article><article><span>Reset password</span><input placeholder="Email" [(ngModel)]="resetEmail"><button (click)="requestReset()">Solicitar</button><code>{{resetToken}}</code></article></div></section>
      <section *ngIf="tab==='audit'" class="panel"><table><tr><th>Fecha</th><th>Accion</th><th>Usuario</th><th>Entidad</th></tr><tr *ngFor="let a of audit"><td>{{a.createdAt | date:'short'}}</td><td>{{a.action}}</td><td>{{a.userId}}</td><td>{{a.entityType}}</td></tr></table></section>
    </main>
  </div>`,
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  tab: Tab = 'users';
  users: any[] = []; companies: any[] = []; branches: any[] = []; tenants: any[] = []; audit: any[] = [];
  license: any; error = ''; mfa: any; mfaCode = ''; resetEmail = ''; resetToken = '';
  userForm = { fullName: '', email: '', password: '', roles: 'USER' };
  companyForm = { name: '', taxId: '' };
  branchForm = { companyId: '', code: '', name: '' };
  tenantForm = { code: '', name: '' };
  get title() { return ({ users:'Usuarios', companies:'Empresas', branches:'Sucursales', tenants:'Tenants', security:'Seguridad', audit:'Auditoria' } as Record<Tab,string>)[this.tab]; }
  ngOnInit() { if (!localStorage.getItem('atlas_token')) this.router.navigateByUrl('/login'); this.loadAll(); }
  loadAll() {
    this.api.get<any>('/licensing/usage').subscribe(v => this.license = v);
    this.api.get<any[]>('/users').subscribe(v => this.users = v);
    this.api.get<any[]>('/companies').subscribe(v => this.companies = v);
    this.api.get<any[]>('/branches').subscribe(v => this.branches = v);
    this.api.get<any[]>('/tenants').subscribe({ next: v => this.tenants = v, error: () => this.tenants = [] });
    this.api.get<any[]>('/audit').subscribe({ next: v => this.audit = v, error: () => this.audit = [] });
  }
  createUser() { this.api.post('/users', { ...this.userForm, roles: this.userForm.roles.split(',').map(r => r.trim()), permissions: [] }).subscribe({ next: () => this.loadAll(), error: e => this.error = e.error?.message }); }
  deactivateUser(u: any) { this.api.patch(`/users/${u.id}`, { status: 'INACTIVE' }).subscribe(() => this.loadAll()); }
  createCompany() { this.api.post('/companies', this.companyForm).subscribe(() => this.loadAll()); }
  createBranch() { this.api.post('/branches', this.branchForm).subscribe(() => this.loadAll()); }
  createTenant() { this.api.post('/tenants', this.tenantForm).subscribe(() => this.loadAll()); }
  setupMfa() { this.api.post('/auth/mfa/setup', {}).subscribe(v => this.mfa = v); }
  enableMfa() { this.api.post('/auth/mfa/enable', { code: this.mfaCode }).subscribe(() => this.loadAll()); }
  requestReset() { this.api.post<any>('/auth/password/forgot', { tenantId: localStorage.getItem('atlas_tenant_id'), email: this.resetEmail }).subscribe(v => this.resetToken = v.resetToken ?? 'Enviado'); }
  logout() { this.api.post('/auth/logout', { refreshToken: localStorage.getItem('atlas_refresh_token') }).subscribe(); localStorage.clear(); this.router.navigateByUrl('/login'); }
}
