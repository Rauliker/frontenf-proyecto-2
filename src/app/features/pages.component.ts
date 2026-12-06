import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../core/services/auth.service';
import { ApiService } from '../core/services/api.service';
import { Exchange, Match, Review, Skill, User, UserSkill } from '../shared/models/models';

function messageFrom(error: unknown): string {
  const response = error as { error?: { message?: string }; message?: string };
  return response.error?.message || response.message || 'No se pudo completar la petición al servidor.';
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">APRENDE · ENSEÑA · CONECTA</span>
        <h1>Comparte lo que sabes.<br><em>Aprende lo que amas.</em></h1>
        <p>SkillSwap conecta personas que quieren intercambiar conocimientos. Sin dinero, solo aprendizaje compartido.</p>
        <div class="hero-actions">
          <a routerLink="/register" class="btn primary">Comenzar ahora <span>→</span></a>
          <a routerLink="/login" class="btn secondary">Tengo una cuenta</a>
        </div>
      </div>
    </section>
    <section class="how">
      <span class="section-label">CÓMO FUNCIONA</span>
      <h2>Intercambiar habilidades es fácil</h2>
      <div class="steps">
        <article><span>01</span><div class="step-icon">◎</div><h3>Crea tu perfil</h3><p>Describe lo que sabes y lo que te gustaría aprender.</p></article>
        <article><span>02</span><div class="step-icon">⌁</div><h3>Encuentra tu match</h3><p>Descubre personas con intereses compatibles.</p></article>
        <article><span>03</span><div class="step-icon">⇄</div><h3>Intercambiad</h3><p>Acepta una propuesta y empezad a aprender juntos.</p></article>
      </div>
    </section>
  `
})
export class HomeComponent {}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <a routerLink="/" class="auth-brand"><span class="brand-mark">S</span><b>SkillSwap</b></a>
        <h1>Bienvenido de nuevo</h1><p class="muted">Continúa aprendiendo con la comunidad.</p>
        @if (error) { <div class="alert" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Email<input type="email" formControlName="email" autocomplete="email" placeholder="nombre@ejemplo.com"></label>
          <label>Contraseña<input type="password" formControlName="password" autocomplete="current-password" placeholder="Tu contraseña"></label>
          <button class="btn primary full" [disabled]="form.invalid || loading">{{ loading ? 'Iniciando...' : 'Iniciar sesión' }}</button>
        </form>
        <p class="auth-switch">¿No tienes cuenta? <a routerLink="/register">Crear cuenta</a></p>
      </div>
    </section>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  loading = false;
  error = '';

  submit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = '';
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page register-page">
      <div class="auth-card">
        <a routerLink="/" class="auth-brand"><span class="brand-mark">S</span><b>SkillSwap</b></a>
        <h1>Crea tu cuenta</h1><p class="muted">Empieza a intercambiar conocimientos hoy.</p>
        @if (error) { <div class="alert" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid"><label>Nombre<input formControlName="firstName" autocomplete="given-name"></label><label>Apellidos<input formControlName="lastName" autocomplete="family-name"></label></div>
          <label>Nombre de usuario<input formControlName="username" autocomplete="username"></label>
          <label>Email<input type="email" formControlName="email" autocomplete="email"></label>
          <label>Contraseña<input type="password" formControlName="password" autocomplete="new-password"></label>
          <button class="btn primary full" [disabled]="form.invalid || loading">{{ loading ? 'Creando cuenta...' : 'Crear cuenta' }}</button>
        </form>
        <p class="auth-switch">¿Ya tienes cuenta? <a routerLink="/login">Iniciar sesión</a></p>
      </div>
    </section>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    firstName: [''], lastName: ['']
  });
  loading = false;
  error = '';

  submit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = '';
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
}

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page dashboard">
      <div class="page-heading"><div><span class="section-label">PANEL PRINCIPAL</span><h1>Hola, {{ user?.firstName || user?.username || '...' }} <span>👋</span></h1></div><a routerLink="/profile/edit" class="btn secondary small">Editar perfil</a></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      @if (loading) { <p class="loading-state">Cargando tus datos...</p> }
      @if (!loading && user) {
        <div class="stats-grid">
          <article><span class="stat-icon purple">◎</span><div><small>Habilidades</small><strong>{{ (user.offers?.length || 0) + (user.wants?.length || 0) }}</strong></div></article>
          <article><span class="stat-icon blue">⌁</span><div><small>Coincidencias</small><strong>{{ matches.length }}</strong></div></article>
          <article><span class="stat-icon orange">⇄</span><div><small>Intercambios</small><strong>{{ exchanges.length }}</strong></div></article>
          <article><span class="stat-icon green">★</span><div><small>Valoración</small><strong>{{ user.averageRating ?? '—' }}</strong></div></article>
        </div>
        <div class="dashboard-grid">
          <article class="panel-card"><div class="card-heading"><h2>Coincidencias</h2><a routerLink="/matches">Ver todas</a></div>
            @for (match of matches.slice(0, 3); track match.id) {
              <div class="mini-match"><span class="user-avatar lavender">{{ initials(match.firstName, match.lastName, match.username) }}</span><div><b>{{ match.firstName }} {{ match.lastName }}</b><small>{{ skillNames(match.offeredSkills) }}</small></div><strong>{{ match.compatibilityPercentage }}%</strong></div>
            } @empty { <p class="empty-state">Todavía no hay coincidencias disponibles.</p> }
          </article>
          <article class="panel-card"><div class="card-heading"><h2>Solicitudes recibidas</h2><a routerLink="/exchanges">Ver todas</a></div>
            @for (exchange of pendingExchanges.slice(0, 3); track exchange.id) {
              <div class="request"><span class="user-avatar peach">{{ initials(exchange.requester.firstName, exchange.requester.lastName, exchange.requester.username) }}</span><div><b>{{ exchange.requester.firstName || exchange.requester.username }} solicita {{ exchange.requestedSkill.name }}</b><small>{{ exchange.createdAt | date:'mediumDate' }}</small></div><span class="status pending">Pendiente</span></div>
            } @empty { <p class="empty-state">No tienes solicitudes pendientes.</p> }
          </article>
        </div>
      }
    </section>
  `
})
export class DashboardComponent {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  user: User | null = null;
  matches: Match[] = [];
  exchanges: Exchange[] = [];
  loading = true;
  error = '';
  get pendingExchanges(): Exchange[] { return this.exchanges.filter(exchange => exchange.status === 'PENDING'); }

  constructor() {
    this.auth.getCurrentUser().subscribe({
      next: user => {
        this.user = user;
        this.cdr.markForCheck();
        this.api.matches().subscribe({
          next: items => { this.matches = items; this.cdr.markForCheck(); },
          error: error => { this.error = messageFrom(error); this.cdr.markForCheck(); }
        });
        this.api.exchanges().subscribe({
          next: items => { this.exchanges = items; this.loading = false; this.cdr.markForCheck(); },
          error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
        });
      },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }

  initials(first?: string | null, last?: string | null, username?: string): string {
    return `${first?.[0] || username?.[0] || ''}${last?.[0] || ''}`.toUpperCase();
  }
  skillNames(skills: Skill[] = []): string { return skills.map(skill => skill.name).join(' · '); }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <div class="page-heading"><div><span class="section-label">MI CUENTA</span><h1>{{ isEditing ? 'Editar perfil' : 'Mi perfil' }}</h1></div>
        @if (!isEditing && !isOtherProfile) { <a routerLink="/profile/edit" class="btn secondary small">Editar perfil</a> }
      </div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      @if (loading) { <p class="loading-state">Cargando perfil...</p> }
      @if (!loading && user) {
        @if (isEditing) {
          <article class="panel-card form-card">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="form-grid"><label>Nombre<input formControlName="firstName"></label><label>Apellidos<input formControlName="lastName"></label></div>
              <label>Biografía<input formControlName="bio"></label><label>Ubicación<input formControlName="location"></label><label>Imagen de perfil (URL)<input formControlName="profileImage"></label>
              <button class="btn primary" [disabled]="form.invalid || saving">{{ saving ? 'Guardando...' : 'Guardar cambios' }}</button>
            </form>
            @if (!isOtherProfile) { <button class="btn danger" type="button" (click)="deleteAccount()">Eliminar cuenta</button> }
          </article>
        } @else {
          <div class="profile-layout">
            <aside class="profile-card">
              @if (user.profileImage) { <img class="large-avatar profile-image" [src]="user.profileImage" [alt]="'Foto de ' + user.username"> }
              @else { <div class="large-avatar">{{ initials(user) }}</div> }
              <h2>{{ fullName(user) }}</h2><p class="handle">&#64;{{ user.username }}</p>
              @if (user.location) { <p class="muted">{{ user.location }}</p> }
              @if (user.averageRating != null) { <div class="rating">★ {{ user.averageRating }}</div> }
            </aside>
            <div class="profile-content">
              @if (user.bio) { <article class="panel-card"><h2>Sobre mí</h2><p>{{ user.bio }}</p></article> }
              <article class="panel-card"><h2>Habilidades que ofrezco</h2><div class="tag-row">
                @for (item of user.offers || []; track item.id) { <span class="tag offer">{{ item.skill.name }}</span> }
                @empty { <p class="empty-state">No hay habilidades ofrecidas.</p> }
              </div></article>
              <article class="panel-card"><h2>Quiero aprender</h2><div class="tag-row">
                @for (item of user.wants || []; track item.id) { <span class="tag want">{{ item.skill.name }}</span> }
                @empty { <p class="empty-state">No hay habilidades deseadas.</p> }
              </div></article>
            </div>
          </div>
        }
      }
    </section>
  `
})
export class ProfileComponent {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  user: User | null = null;
  loading = true;
  saving = false;
  error = '';
  readonly isEditing = this.router.url.includes('/edit');
  readonly isOtherProfile = this.route.snapshot.paramMap.has('id');
  form = this.fb.nonNullable.group({
    firstName: [''], lastName: [''], bio: [''], location: [''], profileImage: ['']
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    const request = id ? this.api.user(Number(id)) : this.auth.getCurrentUser();
    request.subscribe({
      next: user => {
        this.user = user;
        this.form.patchValue({
          firstName: user.firstName || '', lastName: user.lastName || '',
          bio: user.bio || '', location: user.location || '', profileImage: user.profileImage || ''
        });
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }

  save(): void {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    this.api.updateProfile(this.form.getRawValue()).subscribe({
      next: user => { this.user = user; this.saving = false; this.cdr.markForCheck(); this.router.navigate(['/profile']); },
      error: error => { this.error = messageFrom(error); this.saving = false; this.cdr.markForCheck(); }
    });
  }

  deleteAccount(): void {
    if (!confirm('¿Seguro que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) return;
    this.api.deleteAccount().subscribe({
      next: () => this.auth.logout(),
      error: error => { this.error = messageFrom(error); this.cdr.markForCheck(); }
    });
  }

  fullName(user: User): string { return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username; }
  initials(user: User): string { return `${user.firstName?.[0] || user.username[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase(); }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <div class="page-heading"><div><span class="section-label">MIS HABILIDADES</span><h1>Gestiona tus habilidades</h1></div><button class="btn primary small" (click)="showForm = !showForm">+ Añadir habilidad</button></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      @if (loading) { <p class="loading-state">Cargando habilidades...</p> }
      @if (showForm) {
        <article class="panel-card form-card"><h2>Nueva habilidad</h2>
          <form [formGroup]="form" (ngSubmit)="addSkill()">
            <div class="form-grid">
              <label>Habilidad<select formControlName="skillId"><option [ngValue]="null">Selecciona una habilidad</option>@for (skill of skills; track skill.id) { <option [ngValue]="skill.id">{{ skill.name }}</option> }</select></label>
              <label>Tipo<select formControlName="type"><option value="OFFER">Puedo enseñar</option><option value="WANT">Quiero aprender</option></select></label>
              <label>Nivel<select formControlName="level"><option value="BEGINNER">Principiante</option><option value="INTERMEDIATE">Intermedio</option><option value="ADVANCED">Avanzado</option></select></label>
              <label>Descripción<input formControlName="description"></label>
            </div>
            <button class="btn primary small" [disabled]="form.invalid || saving">{{ saving ? 'Guardando...' : 'Guardar habilidad' }}</button>
          </form>
        </article>
      }
      @if (!loading) {
        <div class="skills-columns">
          <article class="panel-card"><h2>Habilidades que ofrezco <span class="count">{{ offers.length }}</span></h2>
            @for (item of offers; track item.id) { <div class="skill-row"><span class="skill-icon code">{{ item.skill.name[0] }}</span><div><b>{{ item.skill.name }}</b><small>{{ levelLabel(item.level) }}@if (item.description) { · {{ item.description }} }</small></div><button type="button" aria-label="Eliminar habilidad" (click)="removeSkill(item.id)">×</button></div> }
            @empty { <p class="empty-state">No ofreces habilidades todavía.</p> }
          </article>
          <article class="panel-card"><h2>Habilidades que quiero aprender <span class="count">{{ wants.length }}</span></h2>
            @for (item of wants; track item.id) { <div class="skill-row"><span class="skill-icon language">{{ item.skill.name[0] }}</span><div><b>{{ item.skill.name }}</b><small>{{ levelLabel(item.level) }}@if (item.description) { · {{ item.description }} }</small></div><button type="button" aria-label="Eliminar habilidad" (click)="removeSkill(item.id)">×</button></div> }
            @empty { <p class="empty-state">No has indicado habilidades que quieras aprender.</p> }
          </article>
        </div>
      }
    </section>
  `
})
export class SkillsComponent {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  skills: Skill[] = [];
  userSkills: UserSkill[] = [];
  loading = true;
  saving = false;
  showForm = false;
  error = '';
  form = this.fb.nonNullable.group({
    skillId: [0, Validators.min(1)],
    type: ['OFFER' as 'OFFER' | 'WANT'],
    level: ['BEGINNER' as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'],
    description: ['']
  });
  get offers(): UserSkill[] { return this.userSkills.filter(item => item.type === 'OFFER'); }
  get wants(): UserSkill[] { return this.userSkills.filter(item => item.type === 'WANT'); }

  constructor() { this.load(); }
  load(): void {
    this.loading = true;
    this.error = '';
    this.api.skills().subscribe({
      next: skills => { this.skills = skills; this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.cdr.markForCheck(); }
    });
    this.api.mySkills().subscribe({
      next: items => { this.userSkills = items; this.loading = false; this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
  addSkill(): void {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    this.api.addSkill(this.form.getRawValue()).subscribe({
      next: item => { this.userSkills = [...this.userSkills, item]; this.form.reset({ skillId: 0, type: 'OFFER', level: 'BEGINNER', description: '' }); this.showForm = false; this.saving = false; this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.saving = false; this.cdr.markForCheck(); }
    });
  }
  removeSkill(id: number): void {
    this.api.deleteSkill(id).subscribe({
      next: () => { this.userSkills = this.userSkills.filter(item => item.id !== id); this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.cdr.markForCheck(); }
    });
  }
  levelLabel(level: string): string { return ({ BEGINNER: 'Principiante', INTERMEDIATE: 'Intermedio', ADVANCED: 'Avanzado' } as Record<string, string>)[level] || level; }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <div class="page-heading"><div><span class="section-label">COMUNIDAD</span><h1>Explorar usuarios</h1></div></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      <form class="search-bar" [formGroup]="form" (ngSubmit)="search()"><span>⌕</span><input formControlName="skill" placeholder="Buscar por habilidad"><button class="btn primary small" [disabled]="loading">{{ loading ? 'Buscando...' : 'Buscar' }}</button></form>
      @if (loading) { <p class="loading-state">Cargando usuarios...</p> }
      @if (!loading) {
        <div class="user-grid">
          @for (user of users; track user.id) {
            <article class="user-card"><div class="cover lavender"></div>
              @if (user.profileImage) { <img class="user-avatar large profile-image" [src]="user.profileImage" [alt]="'Foto de ' + user.username"> }
              @else { <span class="user-avatar large lavender">{{ initials(user) }}</span> }
              <h2>{{ fullName(user) }}</h2><p>&#64;{{ user.username }}@if (user.location) { · {{ user.location }} }</p>
              <div class="tag-row">@for (item of user.offers || []; track item.id) { <span class="tag offer">{{ item.skill.name }}</span> } @empty { <span class="empty-state">Sin habilidades publicadas</span> }</div>
              <a [routerLink]="['/users', user.id]" class="btn secondary full">Ver perfil</a>
              <button class="btn primary full" type="button" [disabled]="!user.offers?.length || loadingOfferSkills" (click)="requestExchange(user)">
                {{ selectedUser?.id === user.id ? 'Cerrar propuesta' : 'Proponer intercambio' }}
              </button>
              @if (selectedUser?.id === user.id) {
                <form class="panel-card form-card exchange-request-form" [formGroup]="requestForm" (ngSubmit)="sendRequest(user)">
                  <h3>Proponer un intercambio</h3>
                  @if (requestError) { <div class="alert" role="alert">{{ requestError }}</div> }
                  @if (loadingOfferSkills) { <p class="loading-state">Cargando tus habilidades...</p> }
                  @if (!loadingOfferSkills && !myOfferSkills.length) { <p class="empty-state">Añade una habilidad que puedas enseñar antes de proponer un intercambio.</p> }
                  <div class="form-grid">
                    <label>Tu habilidad ofrecida<select formControlName="offeredSkillId"><option [ngValue]="0">Selecciona una habilidad</option>@for (item of myOfferSkills; track item.id) { <option [ngValue]="item.skill.id">{{ item.skill.name }}</option> }</select></label>
                    <label>Habilidad que solicitas<select formControlName="requestedSkillId"><option [ngValue]="0">Selecciona una habilidad</option>@for (item of user.offers || []; track item.id) { <option [ngValue]="item.skill.id">{{ item.skill.name }}</option> }</select></label>
                    <label>Mensaje<input formControlName="message"></label>
                  </div>
                  <button class="btn primary small" [disabled]="requestForm.invalid || sendingRequest || loadingOfferSkills || !myOfferSkills.length">{{ sendingRequest ? 'Enviando...' : 'Enviar propuesta' }}</button>
                </form>
              }
            </article>
          } @empty { <p class="empty-state">No se encontraron usuarios.</p> }
        </div>
      }
    </section>
  `
})
export class UsersComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({ skill: [''] });
  requestForm = this.fb.nonNullable.group({
    offeredSkillId: [0, Validators.min(1)],
    requestedSkillId: [0, Validators.min(1)],
    message: ['']
  });
  users: User[] = [];
  myOfferSkills: UserSkill[] = [];
  selectedUser: User | null = null;
  loading = true;
  loadingOfferSkills = false;
  sendingRequest = false;
  error = '';
  requestError = '';
  constructor() { this.search(); }
  search(): void {
    this.loading = true;
    this.error = '';
    this.api.users(this.form.controls.skill.value.trim() || undefined).subscribe({
      next: users => { this.users = users; this.loading = false; this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
  requestExchange(user: User): void {
    if (this.selectedUser?.id === user.id) {
      this.selectedUser = null;
      this.requestError = '';
      return;
    }
    if (this.loadingOfferSkills) return;
    this.selectedUser = user;
    this.myOfferSkills = [];
    this.requestError = '';
    this.requestForm.reset({ offeredSkillId: 0, requestedSkillId: 0, message: '' });
    this.loadingOfferSkills = true;
    this.api.mySkills().subscribe({
      next: items => {
        this.myOfferSkills = items.filter(item => item.type === 'OFFER');
        this.loadingOfferSkills = false;
        this.cdr.markForCheck();
      },
      error: error => {
        if (this.selectedUser?.id === user.id) this.requestError = messageFrom(error);
        this.loadingOfferSkills = false;
        this.cdr.markForCheck();
      }
    });
  }
  sendRequest(user: User): void {
    if (this.selectedUser?.id !== user.id || this.requestForm.invalid || this.sendingRequest || this.loadingOfferSkills) return;
    this.sendingRequest = true;
    this.requestError = '';
    this.api.createExchange({
      receiverId: user.id,
      ...this.requestForm.getRawValue()
    }).subscribe({
      next: () => this.router.navigate(['/exchanges']),
      error: error => { this.requestError = messageFrom(error); this.sendingRequest = false; this.cdr.markForCheck(); }
    });
  }
  fullName(user: User): string { return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username; }
  initials(user: User): string { return `${user.firstName?.[0] || user.username[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase(); }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">RECOMENDACIONES</span><h1>Tus coincidencias</h1></div></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      @if (loading) { <p class="loading-state">Buscando coincidencias...</p> }
      @if (!loading) { <div class="matches-list">
        @for (match of matches; track match.id) {
          <article class="match-card"><span class="user-avatar extra lavender">{{ initials(match) }}</span><div class="match-info"><h2>{{ fullName(match) }} <span>{{ match.compatibilityPercentage }}% compatible</span></h2><p>&#64;{{ match.username }}</p><div class="match-skills"><div><small>Puede enseñar</small><p>{{ skillNames(match.offeredSkills) || '—' }}</p></div><div><small>Quiere aprender</small><p>{{ skillNames(match.wantedSkills) || '—' }}</p></div></div><small>{{ match.reason }}</small></div><button class="btn primary" type="button" (click)="requestExchange(match)">Solicitar intercambio</button></article>
          @if (selectedMatch?.id === match.id) {
            <form class="panel-card form-card exchange-request-form" [formGroup]="requestForm" (ngSubmit)="sendRequest()">
              <h2>Solicitar intercambio con {{ fullName(match) }}</h2>
              @if (requestError) { <div class="alert" role="alert">{{ requestError }}</div> }
              <div class="form-grid">
                <label>Tu habilidad ofrecida<select formControlName="offeredSkillId"><option [ngValue]="0">Selecciona una habilidad</option>@for (item of myOfferSkills; track item.id) { <option [ngValue]="item.skill.id">{{ item.skill.name }}</option> }</select></label>
                <label>Habilidad que solicitas<select formControlName="requestedSkillId"><option [ngValue]="0">Selecciona una habilidad</option>@for (skill of match.offeredSkills; track skill.id) { <option [ngValue]="skill.id">{{ skill.name }}</option> }</select></label>
                <label>Mensaje<input formControlName="message"></label>
              </div>
              <button class="btn primary small" [disabled]="requestForm.invalid || sending || !myOfferSkills.length || !match.offeredSkills.length">{{ sending ? 'Enviando...' : 'Enviar solicitud' }}</button>
            </form>
          }
        } @empty { <p class="empty-state">No hay coincidencias disponibles.</p> }
      </div> }
    </section>
  `
})
export class MatchesComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  matches: Match[] = [];
  myOfferSkills: UserSkill[] = [];
  selectedMatch: Match | null = null;
  loading = true;
  error = '';
  requestError = '';
  sending = false;
  requestForm = this.fb.nonNullable.group({
    offeredSkillId: [0, Validators.min(1)],
    requestedSkillId: [0, Validators.min(1)],
    message: ['']
  });
  constructor() {
    this.api.matches().subscribe({
      next: items => { this.matches = items; this.loading = false; this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
  requestExchange(match: Match): void {
    this.selectedMatch = match;
    this.requestError = '';
    this.requestForm.reset({ offeredSkillId: 0, requestedSkillId: 0, message: '' });
    this.api.mySkills().subscribe({
      next: items => { this.myOfferSkills = items.filter(item => item.type === 'OFFER'); this.cdr.markForCheck(); },
      error: error => { this.requestError = messageFrom(error); this.cdr.markForCheck(); }
    });
  }
  sendRequest(): void {
    if (!this.selectedMatch || this.requestForm.invalid || this.sending) return;
    this.sending = true;
    this.requestError = '';
    this.api.createExchange({
      receiverId: this.selectedMatch.id,
      ...this.requestForm.getRawValue()
    }).subscribe({
      next: () => this.router.navigate(['/exchanges']),
      error: error => { this.requestError = messageFrom(error); this.sending = false; this.cdr.markForCheck(); }
    });
  }
  fullName(match: Match): string { return [match.firstName, match.lastName].filter(Boolean).join(' ') || match.username; }
  initials(match: Match): string { return `${match.firstName?.[0] || match.username[0] || ''}${match.lastName?.[0] || ''}`.toUpperCase(); }
  skillNames(skills: Skill[] = []): string { return skills.map(skill => skill.name).join(' · '); }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NgClass, RouterLink, DatePipe],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">ACTIVIDAD</span><h1>Mis intercambios</h1></div></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      <div class="tabs"><button type="button" [class.active]="filter === 'ALL'" (click)="filter = 'ALL'">Todos <span>{{ exchanges.length }}</span></button><button type="button" [class.active]="filter === 'PENDING'" (click)="filter = 'PENDING'">Pendientes</button><button type="button" [class.active]="filter === 'ACCEPTED'" (click)="filter = 'ACCEPTED'">Aceptados</button><button type="button" [class.active]="filter === 'COMPLETED'" (click)="filter = 'COMPLETED'">Completados</button></div>
      @if (loading) { <p class="loading-state">Cargando intercambios...</p> }
      @if (!loading) { <div class="exchange-list">
        @for (exchange of filteredExchanges; track exchange.id) {
          <article class="exchange-card"><div class="exchange-users"><span class="user-avatar lavender">{{ initials(exchange.requester) }}</span><span class="swap-arrow">⇄</span><span class="user-avatar peach">{{ initials(exchange.receiver) }}</span></div><div class="exchange-info"><h2>{{ exchange.offeredSkill.name }} por {{ exchange.requestedSkill.name }}</h2><p>{{ fullName(exchange.requester) }} ⇄ {{ fullName(exchange.receiver) }}</p><small>{{ exchange.createdAt | date:'mediumDate' }}</small></div><span class="status" [ngClass]="exchange.status.toLowerCase()">{{ statusLabel(exchange.status) }}</span><a class="icon-button" [routerLink]="['/exchanges', exchange.id]" aria-label="Ver intercambio">›</a>
            <div class="exchange-actions">
              @if (exchange.status === 'PENDING' && isReceiver(exchange)) { <button type="button" (click)="act(exchange, 'accept')">Aceptar</button><button type="button" (click)="act(exchange, 'reject')">Rechazar</button> }
              @if (exchange.status === 'PENDING' && isRequester(exchange)) { <button type="button" (click)="act(exchange, 'cancel')">Cancelar</button> }
              @if (exchange.status === 'ACCEPTED') { <button type="button" (click)="act(exchange, 'complete')">Marcar completado</button> }
            </div>
          </article>
        } @empty { <p class="empty-state">No hay intercambios para mostrar.</p> }
      </div> }
    </section>
  `
})
export class ExchangesComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  exchanges: Exchange[] = [];
  currentUser: User | null = null;
  loading = true;
  error = '';
  filter: 'ALL' | Exchange['status'] = 'ALL';
  get filteredExchanges(): Exchange[] { return this.filter === 'ALL' ? this.exchanges : this.exchanges.filter(item => item.status === this.filter); }

  constructor() {
    this.auth.getCurrentUser().subscribe({
      next: user => {
        this.currentUser = user;
        this.cdr.markForCheck();
        this.api.exchanges().subscribe({
          next: items => { this.exchanges = items; this.loading = false; this.cdr.markForCheck(); },
          error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
        });
      },
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
  act(exchange: Exchange, action: 'accept' | 'reject' | 'complete' | 'cancel'): void {
    const request = action === 'accept' ? this.api.acceptExchange(exchange.id)
      : action === 'reject' ? this.api.rejectExchange(exchange.id)
      : action === 'complete' ? this.api.completeExchange(exchange.id)
      : this.api.cancelExchange(exchange.id);
    request.subscribe({
      next: updated => { this.exchanges = this.exchanges.map(item => item.id === updated.id ? updated : item); this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.cdr.markForCheck(); }
    });
  }
  isRequester(exchange: Exchange): boolean { return exchange.requester.id === this.currentUser?.id; }
  isReceiver(exchange: Exchange): boolean { return exchange.receiver.id === this.currentUser?.id; }
  fullName(user: User): string { return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username; }
  initials(user: User): string { return `${user.firstName?.[0] || user.username?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase(); }
  statusLabel(status: Exchange['status']): string { return ({ PENDING: 'Pendiente', ACCEPTED: 'Aceptado', REJECTED: 'Rechazado', COMPLETED: 'Completado', CANCELLED: 'Cancelado' })[status]; }
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">VALORACIONES</span><h1>Reseñas</h1></div></div>
      @if (error) { <div class="alert" role="alert">{{ error }}</div> }
      @if (loading) { <p class="loading-state">Cargando reseñas...</p> }
      @if (!loading) {
        @for (review of reviews; track review.id) {
          <article class="review"><span class="user-avatar lavender">{{ initials(review.reviewer) }}</span><div><h3>{{ fullName(review.reviewer) }} <span>{{ '★'.repeat(review.rating) }}</span></h3>@if (review.comment) { <p>{{ review.comment }}</p> }<small>{{ review.createdAt | date:'mediumDate' }}</small></div></article>
        } @empty { <p class="empty-state">Todavía no has recibido reseñas.</p> }
      }
      <article class="panel-card form-card review-form"><h2>Dejar una reseña</h2><form [formGroup]="form" (ngSubmit)="submit()"><div class="form-grid"><label>ID del intercambio<input type="number" formControlName="exchangeId"></label><label>ID del usuario valorado<input type="number" formControlName="reviewedUserId"></label><label>Puntuación<select formControlName="rating"><option [ngValue]="1">1</option><option [ngValue]="2">2</option><option [ngValue]="3">3</option><option [ngValue]="4">4</option><option [ngValue]="5">5</option></select></label><label>Comentario<input formControlName="comment"></label></div><button class="btn primary small" [disabled]="form.invalid || saving">{{ saving ? 'Enviando...' : 'Enviar reseña' }}</button></form></article>
    </section>
  `
})
export class ReviewsComponent {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  reviews: Review[] = [];
  loading = true;
  saving = false;
  error = '';
  form = this.fb.nonNullable.group({
    exchangeId: [0, Validators.min(1)],
    reviewedUserId: [0, Validators.min(1)],
    rating: [5, [Validators.min(1), Validators.max(5)]],
    comment: ['']
  });
  constructor() {
    this.auth.getCurrentUser().subscribe({
      next: user => this.api.reviews(user.id).subscribe({
        next: items => { this.reviews = items; this.loading = false; this.cdr.markForCheck(); },
        error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
      }),
      error: error => { this.error = messageFrom(error); this.loading = false; this.cdr.markForCheck(); }
    });
  }
  submit(): void {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    this.api.createReview(this.form.getRawValue()).subscribe({
      next: review => { this.reviews = [review, ...this.reviews]; this.saving = false; this.form.reset({ exchangeId: 0, reviewedUserId: 0, rating: 5, comment: '' }); this.cdr.markForCheck(); },
      error: error => { this.error = messageFrom(error); this.saving = false; this.cdr.markForCheck(); }
    });
  }
  fullName(user: User): string { return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username; }
  initials(user: User): string { return `${user.firstName?.[0] || user.username?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase(); }
}
