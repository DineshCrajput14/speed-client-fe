import { Routes } from '@angular/router';
import { StudentExplorerComponent } from './pages/student-explorer/student-explorer.component';
import { CitiesComponent } from './pages/cities/cities.component';


export const routes: Routes = [
  // { path: '', component: MainComponent },
  // { path: 'login', component: LoginComponent },
  // { path: '**', redirectTo: '' },

  // {
  //   path: 'app-student-explorer',
  //   component: StudentExplorerComponent
  // },
 
    // { path: '', component: MainComponent }, // Home route
    // { path: 'login', component: LoginComponent }, // Login page
    { path: 'students', component: StudentExplorerComponent }, 

    { path: 'city', component: CitiesComponent }, 
    { path: '**', redirectTo: '' } 
  ];

