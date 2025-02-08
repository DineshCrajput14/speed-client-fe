import { bootstrapApplication } from '@angular/platform-browser';
// import { AppComponent } from './app.component';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
// import { routes } from './app.routes'; // Ensure you have routing

bootstrapApplication(AppComponent, {
  providers: [
    importProvidersFrom(HttpClientModule), // ✅ Provide HttpClientModule at the root level
    provideRouter(routes), // ✅ Ensure router is provided if using routes
  ]
}).catch(err => console.error(err));
