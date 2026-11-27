import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { HomeComponent } from './features/pages.component';
import { LoginComponent, RegisterComponent } from './features/pages.component';
import { DashboardComponent, ProfileComponent, SkillsComponent, UsersComponent, MatchesComponent, ExchangesComponent, ReviewsComponent } from './features/pages.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'profile/edit', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'users', component: UsersComponent, canActivate: [authGuard] },
  { path: 'users/:id', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'my-skills', component: SkillsComponent, canActivate: [authGuard] },
  { path: 'matches', component: MatchesComponent, canActivate: [authGuard] },
  { path: 'exchanges', component: ExchangesComponent, canActivate: [authGuard] },
  { path: 'exchanges/:id', component: ExchangesComponent, canActivate: [authGuard] },
  { path: 'reviews', component: ReviewsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
