import { Routes } from '@angular/router';
import { CitiesComponent } from './pages/cities/cities.component';
import { LedgerGroupsComponent } from './pages/ledger-groups/ledger-groups.component';
import { LedgerComponent } from './pages/ledgers/ledgers.component';
import { AccountVoucherComponent } from './pages/account-voucher/account-voucher.component';
import { LedgerReportComponent } from './pages/report/ledger-report/ledger-report.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { authGuard } from './utils/guards/auth.guard';
import { StatesComponent } from './pages/states/states.component';
import { DistrictsComponent } from './pages/district/district.component';
import { AdminLoginComponent } from './admin/admin-login/admin-login.component';
import { GroupsComponent } from './pages/groups/groups.component';
import { ItemsComponent } from './pages/items/items.component';
import { UnitsComponent } from './pages/units/units.component';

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
  {
    path: 'admin-login',
    component: AdminLoginComponent,
  },
  { path: 'Cities', component: CitiesComponent, canActivate: [authGuard] },
  { path: 'state', component: StatesComponent, canActivate: [authGuard] },
  { path: 'district', component: DistrictsComponent, canActivate: [authGuard] },
  {
    path: 'ledger-groups',
    component: LedgerGroupsComponent,
    canActivate: [authGuard],
  },
  { path: 'ledgers', component: LedgerComponent, canActivate: [authGuard] },
  {
    path: 'account-voucher',
    component: AccountVoucherComponent,
    canActivate: [authGuard],
  },
  {
    path: 'groups',
    component: GroupsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'items',
    component: ItemsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'units',
    component: UnitsComponent,
    canActivate: [authGuard],
  },

  {
    path: 'ledger-report',
    component: LedgerReportComponent,
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'login' },
];
