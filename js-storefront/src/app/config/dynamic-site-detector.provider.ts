import { APP_INITIALIZER, Provider } from '@angular/core';
import { DynamicSiteDetectorService } from './dynamic-site-detector.service';

/**
 * Factory function for APP_INITIALIZER
 * Starts the dynamic site detector service at app startup
 */
export function initializeSiteDetector(
  siteDetector: DynamicSiteDetectorService
): () => Promise<void> {
  return () => siteDetector.initialize();
}

/**
 * Provider for dynamic site detection
 * Add this to your app module or config providers
 */
export const DYNAMIC_SITE_DETECTOR_PROVIDER: Provider = {
  provide: APP_INITIALIZER,
  useFactory: initializeSiteDetector,
  deps: [DynamicSiteDetectorService],
  multi: true,
};
