import { Injectable } from '@angular/core';
import { BaseSiteService, Config, ConfigInitializer, SiteContextConfigInitializer } from '@spartacus/core';
import { WindowRef } from '@spartacus/core';
import { firstValueFrom } from 'rxjs';
import { SITE_CONTEXT_MAP, DEFAULT_SITE_KEY, getSiteContext, SiteContextConfig, updateSiteChannel } from './site-context.config';

/**
 * Dynamic Context Config Initializer
 * Implements ConfigInitializer to provide dynamic site context configuration
 * Runs BEFORE APP_INITIALIZER to set up site context configuration
 */
@Injectable({ providedIn: 'root' })
export class DynamicContextConfigInitializer implements ConfigInitializer {
  readonly scopes: string[] = ['context', 'i18n'];

  constructor(
    private windowRef: WindowRef,
    private baseSiteService: BaseSiteService
  ) {}

  /**
   * Get site configuration based on URL
   * This runs synchronously during config initialization phase
   */
  async configFactory(): Promise<Config> {
    let fullUrl = '';

    if (this.windowRef.isBrowser()) {
      fullUrl = this.windowRef.location?.href?.toLowerCase() || '';
    } else {
      fullUrl = this.windowRef.location?.href?.toLowerCase() || '';
    }

    console.log('-------------------------');
    console.log('[Config Initializer] SSR Mode:', !this.windowRef.isBrowser());
    console.log('[Config Initializer] Full URL:', fullUrl);
    console.log('-------------------------');

    // Match base site from URL - tries API first, fallback to static config
    const siteConfig = await this.matchBaseSiteByUrl(fullUrl);

    console.log('[Config Initializer] Final BaseSite:', siteConfig.baseSite);
    console.log('[Config Initializer] Languages:', siteConfig.languages);
    console.log('[Config Initializer] Currencies:', siteConfig.currencies);

    return {
      context: {
        baseSite: [siteConfig.baseSite],
        language: siteConfig.languages,
        currency: siteConfig.currencies,
      },
      i18n: {
        fallbackLang: siteConfig.languages[0],
      },
    };
  }

  /**
   * Match base site by checking URL against baseSites from API
   * Falls back to static configuration if API fails
   */
  private async matchBaseSiteByUrl(fullUrl: string): Promise<{ baseSite: string; languages: string[]; currencies: string[] }> {
    // Default fallback
    const defaultSiteConfig = getSiteContext(DEFAULT_SITE_KEY);
    const defaultConfig = {
      baseSite: defaultSiteConfig.baseSite,
      languages: defaultSiteConfig.languageCurrencyMap.map(m => m.language),
      currencies: defaultSiteConfig.languageCurrencyMap.map(m => m.currency),
    };

    try {
      console.log('[Config Initializer] 🔄 Fetching baseSites from API...');
      
      // Try to fetch baseSites from API with timeout
      const baseSitesResponse = await Promise.race([
        firstValueFrom(this.baseSiteService.getAll(), { defaultValue: null }),
        new Promise<null>((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
      ]);

      console.log('[Config Initializer] API Response:', baseSitesResponse);

      if (!baseSitesResponse || !Array.isArray(baseSitesResponse)) {
        console.warn('[Config Initializer] ⚠️ No baseSites from API, using static config');
        return defaultConfig;
      }

      // Extract baseSite from URL path segments and match exactly
      const pathSegments = fullUrl.split('/').filter(Boolean);
      console.log('[Config Initializer] Path segments:', pathSegments);

      // Check each segment against API baseSites (exact match, case-insensitive)
      for (const segment of pathSegments) {
        const segmentLower = segment.toLowerCase().split('?')[0]; // Remove query params
        
        const site = baseSitesResponse.find(s => s.uid?.toLowerCase() === segmentLower);
        if (site) {
          console.log('[Config Initializer] ✓ Exact match found:', site.uid);

          // Capture and store channel from API response
          if (site.channel) {
            const channel = site.channel?.toUpperCase() === 'B2B' ? 'B2B' : 'B2C';
            updateSiteChannel(site.uid, channel);
            console.log('[Config Initializer] Channel detected:', channel);
          }

          // Extract languages and currencies from baseStore
          let languages = ['en'];
          let currencies = ['USD'];

          if (site.baseStore) {
            // Extract from baseStore
            if (site.baseStore.languages && Array.isArray(site.baseStore.languages)) {
              languages = site.baseStore.languages.map((l: any) => l.isocode || l).filter(Boolean);
            }
            if (site.baseStore.currencies && Array.isArray(site.baseStore.currencies)) {
              currencies = site.baseStore.currencies.map((c: any) => c.isocode || c).filter(Boolean);
            }
          }

          console.log('[Config Initializer] Extracted Languages:', languages);
          console.log('[Config Initializer] Extracted Currencies:', currencies);

          return {
            baseSite: site.uid || DEFAULT_SITE_KEY,
            languages: languages.length > 0 ? languages : ['en'],
            currencies: currencies.length > 0 ? currencies : ['USD'],
          };
        }
      }

      // No match found in URL, use default
      console.log('[Config Initializer] ⚠️ No baseSite matched URL, using default:', DEFAULT_SITE_KEY);
      return defaultConfig;

    } catch (error) {
      // API failed, use static configuration
      console.warn('[Config Initializer] ⚠️ API error:', error);
      console.log('[Config Initializer] Using static configuration');
      return defaultConfig;
    }
  }

  /**
   * Stable key for caching configuration
   */
  getStableConfigKey(): string {
    return 'dynamicSiteContextConfig';
  }
}

/**
 * Factory function for CONFIG_INITIALIZER
 * Returns the SiteContextConfigInitializer for Spartacus to use
 */
export function initDynamicSiteContext(
  configInitializer: SiteContextConfigInitializer
): ConfigInitializer {
  return configInitializer;
}
