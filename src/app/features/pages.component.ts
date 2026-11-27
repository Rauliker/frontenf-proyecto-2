import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, NgClass } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../core/services/auth.service';
import { ApiService } from '../core/services/api.service';
import { User, Skill, Match, Exchange } from '../shared/models/models';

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
        <div class="social-proof">
          <div class="avatars"><span>A</span><span>M</span><span>L</span><span>+2k</span></div>
          <div><strong>Más de 2.000 personas</strong><small>Aprendiendo juntas</small></div>
        </div>
      </div>
      <div class="hero-art">
        <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
        <div class="skill-card card-a"><span class="skill-icon code">⌨</span><div><b>Programación</b><small>Java · Python · Web</small></div></div>
        <div class="skill-card card-b"><span class="skill-icon photo">◉</span><div><b>Fotografía</b><small>Retrato · Edición</small></div></div>
        <div class="skill-card card-c"><span class="skill-icon language">A</span><div><b>Idiomas</b><small>English · Español</small></div></div>
        <div class="swap-center"><span>⇄</span><small>Nuevo intercambio</small></div>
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
        @if (error) { <div class="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Email<input type="email" formControlName="email" placeholder="nombre@ejemplo.com"></label>
          <label>Contraseña<div class="password-input"><input type="password" formControlName="password" placeholder="Tu contraseña"></div></label>
          <button class="btn primary full" [disabled]="form.invalid || loading">{{ loading ? 'Iniciando...' : 'Iniciar sesión' }}</button>
        </form>
        <p class="auth-switch">¿No tienes cuenta? <a routerLink="/register">Crear cuenta</a></p>
      </div>
    </section>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder); private auth = inject(AuthService); private router = inject(Router); private platform = inject(PLATFORM_ID);
  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  loading = false; error = '';
  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.error = 'No se pudo conectar con el servidor. Accediendo al modo demostración.';
        if (isPlatformBrowser(this.platform)) {
          sessionStorage.setItem('skillswap_token', 'demo-token');
          sessionStorage.setItem('skillswap_user', JSON.stringify({ id: 1, username: 'marina', email: this.form.value.email, firstName: 'Marina', lastName: 'Costa' }));
        }
        setTimeout(() => this.router.navigate(['/dashboard']), 500);
      }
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
        @if (error) { <div class="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid"><label>Nombre<input formControlName="firstName" placeholder="Ana"></label><label>Apellidos<input formControlName="lastName" placeholder="Garcia"></label></div>
          <label>Nombre de usuario<input formControlName="username" placeholder="ana123"></label>
          <label>Email<input type="email" formControlName="email" placeholder="ana@ejemplo.com"></label>
          <label>Contraseña<input type="password" formControlName="password" placeholder="Mínimo 8 caracteres"></label>
          <button class="btn primary full" [disabled]="form.invalid || loading">{{ loading ? 'Creando cuenta...' : 'Crear cuenta' }}</button>
        </form>
        <p class="auth-switch">¿Ya tienes cuenta? <a routerLink="/login">Iniciar sesión</a></p>
      </div>
    </section>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder); private auth = inject(AuthService); private router = inject(Router); private platform = inject(PLATFORM_ID);
  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    firstName: [''], lastName: ['']
  });
  loading = false; error = '';
  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.error = 'No se pudo conectar con el servidor. Se iniciará una sesión demostrativa.';
        if (isPlatformBrowser(this.platform)) {
          sessionStorage.setItem('skillswap_token', 'demo-token');
          sessionStorage.setItem('skillswap_user', JSON.stringify({ id: 1, username: this.form.value.username, email: this.form.value.email, firstName: this.form.value.firstName, lastName: this.form.value.lastName }));
        }
        setTimeout(() => this.router.navigate(['/dashboard']), 500);
      }
    });
  }
}

@Component({
  standalone: true, imports: [RouterLink],
  template: `
    <section class="page dashboard">
      <div class="page-heading"><div><span class="section-label">PANEL PRINCIPAL</span><h1>Hola, Marina <span>👋</span></h1></div><a routerLink="/profile/edit" class="btn secondary small">Editar perfil</a></div>
      <div class="stats-grid">
        <article><span class="stat-icon purple">◎</span><div><small>Habilidades</small><strong>8</strong></div></article>
        <article><span class="stat-icon blue">⌁</span><div><small>Coincidencias</small><strong>12</strong></div></article>
        <article><span class="stat-icon orange">⇄</span><div><small>Intercambios</small><strong>4</strong></div></article>
        <article><span class="stat-icon green">★</span><div><small>Valoración</small><strong>4.8</strong></div></article>
      </div>
      <div class="dashboard-grid">
        <article class="panel-card"><div class="card-heading"><h2>Coincidencias destacadas</h2><a routerLink="/matches">Ver todas</a></div>
          <div class="mini-match"><span class="user-avatar lavender">AC</span><div><b>Ana Castro</b><small>Diseño · Fotografía</small></div><strong>94%</strong></div>
          <div class="mini-match"><span class="user-avatar peach">JL</span><div><b>Javier López</b><small>Java · Inglés</small></div><strong>88%</strong></div>
          <div class="mini-match"><span class="user-avatar mint">SM</span><div><b>Sara Martín</b><small>Programación · Cocina</small></div><strong>82%</strong></div>
        </article>
        <article class="panel-card"><div class="card-heading"><h2>Solicitudes pendientes</h2><a routerLink="/exchanges">Ver todas</a></div>
          <div class="request"><span class="user-avatar peach">JL</span><div><b>Javier quiere aprender Fotografía</b><small>Enviado hace 2 horas</small></div><span class="status pending">Pendiente</span></div>
          <div class="request"><span class="user-avatar mint">SM</span><div><b>Sara ofrece Java a cambio</b><small>Enviado ayer</small></div><span class="status pending">Pendiente</span></div>
        </article>
      </div>
    </section>
  `
})
export class DashboardComponent {}

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <div class="page-heading"><div><span class="section-label">MI CUENTA</span><h1>Mi perfil</h1></div></div>
      <div class="profile-layout">
        <aside class="profile-card"><div class="large-avatar">MC</div><h2>Marina Costa</h2><p class="handle">@marina</p><p class="muted">Diseño UX · Madrid</p><div class="rating">★ 4.8 <span>(24 reseñas)</span></div><a routerLink="/profile/edit" class="btn secondary full">Editar perfil</a></aside>
        <div class="profile-content"><article class="panel-card"><h2>Sobre mí</h2><p>Diseñadora UX apasionada por compartir conocimientos de diseño y aprender nuevas habilidades creativas.</p></article>
        <article class="panel-card"><div class="card-heading"><h2>Habilidades que ofrezco</h2><a routerLink="/my-skills">Gestionar</a></div><div class="tag-row"><span class="tag offer">Diseño UX</span><span class="tag offer">Figma</span><span class="tag offer">Fotografía</span></div></article>
        <article class="panel-card"><h2>Quiero aprender</h2><div class="tag-row"><span class="tag want">Java</span><span class="tag want">Inglés</span></div></article></div>
      </div>
    </section>
  `
})
export class ProfileComponent {}

@Component({
  standalone: true, imports: [ReactiveFormsModule],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">MIS HABILIDADES</span><h1>Gestiona tus habilidades</h1></div><button class="btn primary small" (click)="showForm=!showForm">+ Añadir habilidad</button></div>
    @if (showForm) { <article class="panel-card form-card"><h2>Nueva habilidad</h2><div class="form-grid"><label>Habilidad<select><option>Programación</option><option>Fotografía</option><option>Idiomas</option></select></label><label>Tipo<select><option>OFFER — Puedo enseñar</option><option>WANT — Quiero aprender</option></select></label><label>Nivel<select><option>BEGINNER</option><option>INTERMEDIATE</option><option>ADVANCED</option></select></label></div><button class="btn primary small">Guardar habilidad</button></article> }
    <div class="skills-columns"><article class="panel-card"><h2>Habilidades que ofrezco <span class="count">3</span></h2><div class="skill-row"><span class="skill-icon code">D</span><div><b>Diseño UX</b><small>Avanzado · Diseño e investigación</small></div><button>•••</button></div><div class="skill-row"><span class="skill-icon photo">F</span><div><b>Figma</b><small>Avanzado · Diseño de interfaces</small></div><button>•••</button></div></article>
    <article class="panel-card"><h2>Habilidades que quiero aprender <span class="count">2</span></h2><div class="skill-row"><span class="skill-icon code">J</span><div><b>Java</b><small>Principiante</small></div><button>•••</button></div><div class="skill-row"><span class="skill-icon language">A</span><div><b>Inglés</b><small>Intermedio</small></div><button>•••</button></div></article></div>
    </section>
  `
})
export class SkillsComponent { showForm = false; }

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">COMUNIDAD</span><h1>Explorar usuarios</h1></div></div><div class="search-bar"><span>⌕</span><input placeholder="Buscar por nombre o habilidad"><button class="btn primary small">Buscar</button></div>
    <div class="user-grid">
      <article class="user-card"><div class="cover lavender"></div><span class="user-avatar large lavender">AC</span><h2>Ana Castro</h2><p>@ana.castro · Madrid</p><div class="tag-row"><span class="tag offer">Fotografía</span><span class="tag offer">Diseño</span></div><a routerLink="/users/2" class="btn secondary full">Ver perfil</a></article>
      <article class="user-card"><div class="cover peach"></div><span class="user-avatar large peach">JL</span><h2>Javier López</h2><p>@javier · Barcelona</p><div class="tag-row"><span class="tag offer">Java</span><span class="tag want">Inglés</span></div><a routerLink="/users/3" class="btn secondary full">Ver perfil</a></article>
      <article class="user-card"><div class="cover mint"></div><span class="user-avatar large mint">SM</span><h2>Sara Martín</h2><p>@sara.m · Valencia</p><div class="tag-row"><span class="tag offer">Python</span><span class="tag want">Cocina</span></div><a routerLink="/users/4" class="btn secondary full">Ver perfil</a></article>
    </div></section>
  `
})
export class UsersComponent {}

@Component({
  standalone: true, imports: [RouterLink],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">RECOMENDACIONES</span><h1>Tus coincidencias</h1></div></div>
    <div class="matches-list">
      <article class="match-card"><span class="user-avatar extra lavender">AC</span><div class="match-info"><h2>Ana Castro <span>94% compatible</span></h2><p>@ana.castro · Madrid</p><div class="match-skills"><div><small>Puede enseñar</small><p><b>Fotografía</b> · Diseño gráfico</p></div><div><small>Quiere aprender</small><p><b>Java</b> · Inglés</p></div></div></div><button class="btn primary">Solicitar intercambio</button></article>
      <article class="match-card"><span class="user-avatar extra peach">JL</span><div class="match-info"><h2>Javier López <span>88% compatible</span></h2><p>@javier · Barcelona</p><div class="match-skills"><div><small>Puede enseñar</small><p><b>Java</b> · Spring Boot</p></div><div><small>Quiere aprender</small><p><b>Fotografía</b> · Figma</p></div></div></div><button class="btn primary">Solicitar intercambio</button></article>
      <article class="match-card"><span class="user-avatar extra mint">SM</span><div class="match-info"><h2>Sara Martín <span>82% compatible</span></h2><p>@sara.m · Valencia</p><div class="match-skills"><div><small>Puede enseñar</small><p><b>Python</b> · Cocina</p></div><div><small>Quiere aprender</small><p><b>Diseño UX</b></p></div></div></div><button class="btn primary">Solicitar intercambio</button></article>
    </div></section>
  `
})
export class MatchesComponent {}

@Component({
  standalone: true, imports: [NgClass, RouterLink],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">ACTIVIDAD</span><h1>Mis intercambios</h1></div></div>
    <div class="tabs"><button class="active">Todos <span>4</span></button><button>Pendientes <span>2</span></button><button>Aceptados <span>1</span></button><button>Completados <span>1</span></button></div>
    <div class="exchange-list">
      <article class="exchange-card"><div class="exchange-users"><span class="user-avatar lavender">AC</span><span class="swap-arrow">⇄</span><span class="user-avatar peach">JL</span></div><div class="exchange-info"><h2>Fotografía por Java</h2><p>Ana Castro ⇄ Javier López</p><small>Creado hace 2 horas</small></div><span class="status pending">Pendiente</span><button class="icon-button">›</button></article>
      <article class="exchange-card"><div class="exchange-users"><span class="user-avatar mint">SM</span><span class="swap-arrow">⇄</span><span class="user-avatar lavender">MC</span></div><div class="exchange-info"><h2>Python por Diseño UX</h2><p>Sara Martín ⇄ Marina Costa</p><small>Creado ayer</small></div><span class="status accepted">Aceptado</span><button class="icon-button">›</button></article>
      <article class="exchange-card"><div class="exchange-users"><span class="user-avatar peach">JL</span><span class="swap-arrow">⇄</span><span class="user-avatar lavender">MC</span></div><div class="exchange-info"><h2>Inglés por Fotografía</h2><p>Javier López ⇄ Marina Costa</p><small>Completado el 18 de noviembre</small></div><span class="status completed">Completado</span><button class="icon-button">›</button></article>
    </div></section>
  `
})
export class ExchangesComponent {}

@Component({
  standalone: true, imports: [ReactiveFormsModule],
  template: `
    <section class="page"><div class="page-heading"><div><span class="section-label">VALORACIONES</span><h1>Reseñas</h1></div></div><div class="reviews-summary"><div><strong>4.8</strong><span class="stars">★★★★★</span><small>24 reseñas</small></div><article class="review"><span class="user-avatar lavender">AC</span><div><h3>Ana Castro <span>★★★★★</span></h3><p>Marina explica el diseño UX de forma muy clara y práctica. ¡Un intercambio fantástico!</p><small>Hace 3 días</small></div></article><article class="review"><span class="user-avatar mint">SM</span><div><h3>Sara Martín <span>★★★★★</span></h3><p>Muy buena experiencia. Puntual, organizada y con muchos ejemplos.</p><small>Hace 1 semana</small></div></article></div></section>
  `
})
export class ReviewsComponent {}
