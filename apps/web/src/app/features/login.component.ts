import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `<main class="auth"><section class="card"><p class="eyebrow">ATLAS ENTERPRISE PLATFORM</p><h1>Acceso seguro</h1><p>Plataforma SaaS desarrollada por Nuvora Consulting Group.</p><form (ngSubmit)="login()"><label>Tenant ID<input name="tenant" [(ngModel)]="tenantId" required></label><label>Correo<input name="email" type="email" [(ngModel)]="email" required></label><label>Contrasena<input name="password" type="password" [(ngModel)]="password" required></label><label>Codigo MFA<input name="mfa" [(ngModel)]="mfaCode"></label><button [disabled]="loading">{{loading?'Validando...':'Ingresar'}}</button><small class="error">{{error}}</small></form></section></main>`,
})
export class LoginComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  tenantId = '';
  email = 'admin@atlas.local';
  password = '';
  mfaCode = '';
  loading = false;
  error = '';
  login() {
    this.loading = true;
    this.error = '';
    this.http.post<any>('http://localhost:3000/api/v1/auth/login', {
      tenantId: this.tenantId,
      email: this.email,
      password: this.password,
      mfaCode: this.mfaCode || undefined,
    }).subscribe({
      next: r => {
        localStorage.setItem('atlas_token', r.accessToken);
        localStorage.setItem('atlas_refresh_token', r.refreshToken);
        localStorage.setItem('atlas_tenant_id', this.tenantId);
        this.router.navigateByUrl('/admin');
      },
      error: e => {
        this.error = e.error?.message ?? 'No fue posible iniciar sesion';
        this.loading = false;
      },
    });
  }
}
