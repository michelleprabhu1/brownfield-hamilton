/**
 * EXAMPLE: Integrating SmartCxHeaderDirective into Standalone App Configuration
 * 
 * File location: src/app/app.config.ts
 * 
 * This example shows the recommended way to add the scroll-aware header
 * to a Spartacus app using standalone components.
 */

import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideSpartacusConfig } from '@spartacus/core';
import { SmartCxHeaderDirective } from './hamilton/directives/smart-cx-header.directive';

// Import your Spartacus configuration
// import { spartacusConfig } from './config/spartacus.config';

export const appConfig: ApplicationConfig = {
  providers: [
    // Router configuration (disable auto scroll restoration for manual control)
    provideRouter(
      [
        // Your routes here
      ],
      withInMemoryScrolling({
        scrollPositionRestoration: 'disabled', // Prevents scroll reset on navigation
      })
    ),

    // HTTP client
    provideHttpClient(
      // withInterceptors([...]) – add your interceptors here
    ),

    // Spartacus core configuration
    provideSpartacusConfig({
      // baseUrl: '...',
      // apiVersion: '...',
      // ... your Spartacus config
    }),

    // ✅ ADD THE SCROLL-AWARE HEADER DIRECTIVE
    SmartCxHeaderDirective,

    // Other providers...
  ],
};
