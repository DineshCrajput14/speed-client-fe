
import { Routes } from '@angular/router';
import { CitiesComponent } from './pages/cities/cities.component';
import { CastComponent } from './pages/cast/cast.component';
import { LedgerGroupsComponent } from './pages/ledger-groups/ledger-groups.component';
import { LedgersComponent } from './pages/ledgers/ledgers.component';
import { AccountVoucherComponent } from './pages/account-voucher/account-voucher.component';
export const routes: Routes = [
  { path: 'city', component: CitiesComponent },
  { path: 'cast', component: CastComponent },
  { path: 'ledger-groups', component: LedgerGroupsComponent },
  { path: 'ledgers', component: LedgersComponent },
  { path: 'account-voucher', component: AccountVoucherComponent },
  { path: '**', redirectTo: '' }
];

