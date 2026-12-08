import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import {
  provideClientHydration,
  withEventReplay,
  withNoHttpTransferCache,
} from '@angular/platform-browser';
import { AppModule } from './app.module';
import { routes } from './app.routes';
import { SmartCxHeaderDirective } from './hamilton/directives/smart-cx-header.directive';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    importProvidersFrom(AppModule),
    // Router configuration (disable auto scroll restoration for manual control)
    provideRouter(
      [
        // Your routes here
      ],
      withInMemoryScrolling({
        scrollPositionRestoration: 'disabled', // Prevents scroll reset on navigation
      })
    ),
    // ✅ ADD THE SCROLL-AWARE HEADER DIRECTIVE
        SmartCxHeaderDirective,

  ],
};
