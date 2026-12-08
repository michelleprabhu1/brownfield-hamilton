import { Injectable } from '@angular/core';
import { BaseSiteService } from '@spartacus/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { defaultIfEmpty, map, startWith } from 'rxjs/operators';
import {
  SiteContextConfig,
  getSiteContext,
  getCurrencyForLanguage,
  getChannelForSite,
  DEFAULT_SITE_KEY,
} from './site-context.config';

/**
 * Dynamic Site-Aware Configuration Service
 * 
 * Provides site-specific configuration that updates reactively when the active
 * base site changes. This is SSR-friendly and works with Spartacus's BaseSiteService.
 */
@Injectable({ providedIn: 'root' })
export class SiteAwareConfigService {
  private activeSiteConfig$ = new BehaviorSubject<SiteContextConfig>(
    getSiteContext(DEFAULT_SITE_KEY)
  );

  constructor(private baseSiteService: BaseSiteService) {
    // Subscribe to active base site changes and update configuration
    // Use startWith to provide immediate value and defaultIfEmpty to prevent EmptyError
    this.baseSiteService.getActive().pipe(
      startWith(DEFAULT_SITE_KEY),
      defaultIfEmpty(DEFAULT_SITE_KEY)
    ).subscribe((baseSite) => {
      if (baseSite) {
        const config = getSiteContext(baseSite);
        this.activeSiteConfig$.next(config);
      }
    });
  }

  /**
   * Get the current site configuration as Observable
   */
  getSiteConfig$(): Observable<SiteContextConfig> {
    return this.activeSiteConfig$.asObservable();
  }

  /**
   * Get current site configuration synchronously
   */
  getCurrentSiteConfig(): SiteContextConfig {
    return this.activeSiteConfig$.getValue();
  }

  /**
   * Get OCC base URL for current site
   */
  getOccBaseUrl$(): Observable<string> {
    return this.activeSiteConfig$.pipe(map((config) => config.baseUrl));
  }

  /**
   * Get OAuth client ID for current site
   */
  getOAuthClientId$(): Observable<string> {
    return this.activeSiteConfig$.pipe(map((config) => config.oAuthClientId));
  }

  /**
   * Get currency for a specific language in the current site
   */
  getCurrencyForLanguage$(language: string): Observable<string> {
    return this.baseSiteService.getActive().pipe(
      map((baseSite) => {
        if (!baseSite) return 'USD';
        return getCurrencyForLanguage(baseSite, language);
      })
    );
  }

  /**
   * Get all available language-currency mappings for current site
   */
  getLanguageCurrencyMap$(): Observable<Array<{ language: string; currency: string }>> {
    return this.activeSiteConfig$.pipe(
      map((config) => config.languageCurrencyMap)
    );
  }

  /**
   * Get channel (B2B/B2C) for current site as Observable
   */
  getChannel$(): Observable<'B2B' | 'B2C'> {
    return this.activeSiteConfig$.pipe(
      map((config) => config.channel || 'B2C')
    );
  }

  /**
   * Get channel (B2B/B2C) for current site synchronously
   */
  getCurrentChannel(): 'B2B' | 'B2C' {
    return this.activeSiteConfig$.getValue().channel || 'B2C';
  }

  /**
   * Check if current site is B2B
   */
  isB2B(): boolean {
    return this.getCurrentChannel() === 'B2B';
  }

  /**
   * Check if current site is B2C
   */
  isB2C(): boolean {
    return this.getCurrentChannel() === 'B2C';
  }
}
