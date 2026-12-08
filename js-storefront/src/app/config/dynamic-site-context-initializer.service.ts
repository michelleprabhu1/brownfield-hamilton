import { Injectable } from '@angular/core';
import { Config, ConfigInitializer, WindowRef } from '@spartacus/core';
import {
  SITE_CONTEXT_MAP,
  getSiteContext,
  getAllBaseSites,
  getLanguagesForSite,
  getCurrenciesForSite,
} from './site-context.config';

/**
 * Dynamic Site Context Initializer
 * 
 * Extracts baseSite from URL and configures language/currency/OCC baseUrl accordingly.
 * Supports URL patterns:
 * - /apparel-uk-spa -> detects site and uses its default lang/currency
 * - /apparel-uk-spa/en/GBP -> explicit context
 */
@Injectable({ providedIn: 'root' })
export class DynamicSiteContextInitializer implements ConfigInitializer {
  readonly scopes = ['context', 'backend'];

  constructor(private winRef: WindowRef) {}

  async configFactory(): Promise<Config> {
    const pathname = this.winRef.isBrowser()
      ? this.winRef.location?.pathname || '/'
      : '/';

    console.log('[Dynamic Site Context] Analyzing URL:', pathname);

    // Extract baseSite from URL path
    const pathSegments = pathname.split('/').filter(Boolean);
    const allBaseSites = getAllBaseSites();

    // Find if first path segment matches a baseSite
    let detectedBaseSite: string | undefined;
    for (const segment of pathSegments) {
      if (allBaseSites.includes(segment)) {
        detectedBaseSite = segment;
        break;
      }
    }

    if (detectedBaseSite) {
      console.log('[Dynamic Site Context] ✓ Detected baseSite from URL:', detectedBaseSite);
      
      const siteConfig = getSiteContext(detectedBaseSite);
      const languages = getLanguagesForSite(detectedBaseSite);
      const currencies = getCurrenciesForSite(detectedBaseSite);

      console.log('[Dynamic Site Context] Site Config:', {
        baseSite: detectedBaseSite,
        languages,
        currencies,
        defaultLang: siteConfig.defaultLanguage,
        defaultCurrency: siteConfig.defaultCurrency,
        baseUrl: siteConfig.baseUrl,
      });

      return {
        backend: {
          occ: {
            baseUrl: siteConfig.baseUrl,
          },
        },
        context: {
          baseSite: [detectedBaseSite],
          language: languages,
          currency: currencies,
        },
        i18n: {
          fallbackLang: siteConfig.defaultLanguage,
        },
      };
    }

    console.log('[Dynamic Site Context] No baseSite detected in URL, using defaults');
    return {};
  }

  getStableConfigKey(): string {
    return 'dynamicSiteContext';
  }
}
