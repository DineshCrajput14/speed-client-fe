import { Routes } from '@angular/router';
import { CitiesComponent } from './pages/cities/cities.component';
import { CastComponent } from './pages/cast/cast.component';
import { LedgerGroupsComponent } from './pages/ledger-groups/ledger-groups.component';
import { LedgersComponent } from './pages/ledgers/ledgers.component';
import { AccountVoucherComponent } from './pages/account-voucher/account-voucher.component';
import { LedgerReportComponent } from './pages/report/ledger-report/ledger-report.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { authGuard } from './utils/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
  },
  { path: 'city', component: CitiesComponent, canActivate: [authGuard] },
  { path: 'cast', component: CastComponent, canActivate: [authGuard] },
  {
    path: 'ledger-groups',
    component: LedgerGroupsComponent,
    canActivate: [authGuard],
  },
  { path: 'ledgers', component: LedgersComponent, canActivate: [authGuard] },
  {
    path: 'account-voucher',
    component: AccountVoucherComponent,
    canActivate: [authGuard],
  },
  {
    path: 'app-ledger-report',
    component: LedgerReportComponent,
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'login' },
];
