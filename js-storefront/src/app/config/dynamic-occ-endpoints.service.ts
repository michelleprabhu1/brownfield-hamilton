import { Injectable } from '@angular/core';
import { BaseSiteService, OccEndpoints } from '@spartacus/core';
import { first, defaultIfEmpty } from 'rxjs/operators';
import { getSiteContext, DEFAULT_SITE_KEY } from './site-context.config';

/**
 * Dynamic OCC Endpoints Service
 * 
 * Provides OCC base URLs that change dynamically based on the active baseSite.
 * This ensures API calls go to the correct backend for each site.
 */
@Injectable({ providedIn: 'root' })
export class DynamicOccEndpointsService {
  constructor(private baseSiteService: BaseSiteService) {}

  /**
   * Get the OCC base URL for the current active baseSite
   */
  getBaseUrl(): string {
    let activeBaseSite: string = DEFAULT_SITE_KEY;
    
    // Get active baseSite synchronously with fallback
    this.baseSiteService.getActive().pipe(
      first(), // Take first value only
      defaultIfEmpty(DEFAULT_SITE_KEY) // Provide fallback if empty
    ).subscribe((site) => {
      if (site) {
        activeBaseSite = site;
      }
    }).unsubscribe();

    const siteConfig = getSiteContext(activeBaseSite);
    console.log('[Dynamic OCC] Using base URL for', activeBaseSite, ':', siteConfig.baseUrl);
    return siteConfig.baseUrl;
  }

  /**
   * Get OCC endpoints configuration with dynamic base URL
   * NOTE: This service is currently unused - baseUrl is configured statically
   */
  getEndpointsConfig(): string {
    return this.getBaseUrl();
  }
}
