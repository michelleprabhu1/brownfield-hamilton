import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BaseSiteService, LanguageService, CurrencyService } from '@spartacus/core';
import { filter, take } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

interface BaseSiteData {
  uid: string;
  baseStore: {
    languages: Array<{ isocode: string }>;
    currencies: Array<{ isocode: string }>;
    defaultLanguage?: { isocode: string };
    defaultCurrency?: { isocode: string };
  };
  urlPatterns?: string[];
}

/**
 * Dynamic Site Detector Service
 * 
 * Fetches baseSites from API and dynamically sets Spartacus context based on URL.
 * Spartacus OOTB features handle URL structure automatically.
 * 
 * Flow:
 * 1. Extract baseSite from URL (case-insensitive)
 * 2. Extract language/currency from URL if present, otherwise use API defaults
 * 3. Call setActive() on BaseSite/Language/Currency services
 * 4. Spartacus automatically updates URL structure to match
 * 
 * Examples:
 * - /apparel-uk-spa → Sets context, Spartacus adds /en/GBP
 * - /apparel-uk-spa/de/EUR → Uses de/EUR from URL
 * - /APPAREL-UK-SPA → Case-insensitive, works same as lowercase
 */
@Injectable({ providedIn: 'root' })
export class DynamicSiteDetectorService {
  private baseSitesCache: BaseSiteData[] = [];
  private lastDetectedSite: string | null = null;
  private lastProcessedUrl: string | null = null;

  constructor(
    private router: Router,
    private baseSiteService: BaseSiteService,
    private languageService: LanguageService,
    private currencyService: CurrencyService
  ) {}

  /**
   * Initialize the detector - call this in APP_INITIALIZER
   */
  async initialize(): Promise<void> {
    // Fetch baseSites from API
    await this.loadBaseSites();

    // Detect on initial load
    await this.detectAndSetSiteFromUrl(this.router.url);

    // Watch for navigation changes
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(async (event: NavigationEnd) => {
        await this.detectAndSetSiteFromUrl(event.urlAfterRedirects || event.url);
      });

    console.log('[Dynamic Site Detector] Initialized and watching URL changes');
  }

  /**
   * Load baseSites from API and cache them
   */
  private async loadBaseSites(): Promise<void> {
    try {
      const response: any = await firstValueFrom(
        this.baseSiteService.getAll().pipe(take(1))
      );
      
      // Handle both response formats: direct array or wrapped in baseSites property
      if (response) {
        if (Array.isArray(response)) {
          this.baseSitesCache = response;
        } else if (response.baseSites && Array.isArray(response.baseSites)) {
          this.baseSitesCache = response.baseSites;
        }
        console.log('[Dynamic Site Detector] ✓ Cached baseSites:', 
          this.baseSitesCache.map((s: any) => ({ uid: s.uid, hasBaseStore: !!s.baseStore })));
      }
    } catch (error) {
      console.error('[Dynamic Site Detector] Failed to load baseSites:', error);
    }
  }

  private async detectAndSetSiteFromUrl(url: string): Promise<void> {
    // Skip if already processed this exact URL
    if (this.lastProcessedUrl === url) {
      console.log('[Dynamic Site Detector] Already processed URL, skipping:', url);
      return;
    }

    console.log('[Dynamic Site Detector] Analyzing URL:', url);

    const urlLower = url.toLowerCase();
    
    // Extract baseSite from URL path segments and match exactly
    const pathSegments = url.split('/').filter(Boolean);
    console.log('[Dynamic Site Detector] Path segments:', pathSegments);
    
    let matchedSite: BaseSiteData | undefined;
    let baseSiteIndex = -1;
    let baseSiteFromUrl = '';
    
    // Check each segment against API baseSites (exact match, case-insensitive)
    for (let i = 0; i < pathSegments.length; i++) {
      const segment = pathSegments[i];
      const segmentLower = segment.toLowerCase().split('?')[0]; // Remove query params
      
      const site = this.baseSitesCache.find(s => s.uid?.toLowerCase() === segmentLower);
      if (site) {
        matchedSite = site;
        baseSiteIndex = i;
        baseSiteFromUrl = segment.split('?')[0]; // Use original case from URL
        console.log('[Dynamic Site Detector] ✓ Exact match found:', site.uid, 'at index:', baseSiteIndex);
        console.log('[Dynamic Site Detector] ✓ URL segment:', baseSiteFromUrl);
        break;
      }
    }
    
    if (matchedSite) {
      // Only update if baseSite changed
      if (this.lastDetectedSite !== matchedSite.uid.toLowerCase()) {
        this.lastDetectedSite = matchedSite.uid.toLowerCase();
        
        console.log('[Dynamic Site Detector] BaseSiteIndex:', baseSiteIndex);
        console.log('[Dynamic Site Detector] BaseSite from URL:', baseSiteFromUrl);
        console.log('[Dynamic Site Detector] About to call updateSpartacusContext...');
        this.updateSpartacusContext(matchedSite, pathSegments, baseSiteIndex, baseSiteFromUrl);
        console.log('[Dynamic Site Detector] updateSpartacusContext completed');
      } else {
        console.log('[Dynamic Site Detector] BaseSite unchanged, skipping update');
      }
      
      // Mark URL as processed
      this.lastProcessedUrl = url;
    } else {
      console.log('[Dynamic Site Detector] No baseSite detected in URL:', url);
      // Still mark as processed to avoid repeated attempts
      this.lastProcessedUrl = url;
    }
  }

  private updateSpartacusContext(site: BaseSiteData, pathSegments: string[], baseSiteIndex: number, baseSiteFromUrl: string): void {
    try {
      // Extract languages and currencies from baseStore
      const store = site.baseStore;
      
      if (!store) {
        return;
      }

      const languages = store.languages?.map(l => l.isocode) || ['en'];
      const currencies = store.currencies?.map(c => c.isocode) || ['USD'];
      const defaultLanguage = store.defaultLanguage?.isocode || languages[0];
      const defaultCurrency = store.defaultCurrency?.isocode || currencies[0];
      
    // Set active baseSite (use URL segment, not API uid)
    this.baseSiteService.setActive(baseSiteFromUrl);

    // Determine language and currency from URL, fallback to API defaults
    let language = defaultLanguage;
    let currency = defaultCurrency;
    let languageSource = 'API default';
    let currencySource = 'API default';

    // Check URL for language/currency after baseSite: /baseSite/lang/currency/...
    const langIndex = baseSiteIndex + 1;
    const currencyIndex = baseSiteIndex + 2;
    
    if (pathSegments.length > langIndex) {
      const urlLang = pathSegments[langIndex].split('?')[0].toLowerCase();
      if (languages.some(l => l.toLowerCase() === urlLang)) {
        language = languages.find(l => l.toLowerCase() === urlLang)!;
        languageSource = 'URL';
      }
    }

    if (pathSegments.length > currencyIndex) {
      const urlCurrency = pathSegments[currencyIndex].split('?')[0].toUpperCase();
      if (currencies.some(c => c.toUpperCase() === urlCurrency)) {
        currency = currencies.find(c => c.toUpperCase() === urlCurrency)!;
        currencySource = 'URL';
      }
    }

    // Set language and currency - Spartacus will handle URL structure automatically
    this.languageService.setActive(language);
    this.currencyService.setActive(currency);

    } catch (error) {
      console.error('[Dynamic Site Detector] ❌ ERROR in updateSpartacusContext:', error);
      console.error('[Dynamic Site Detector] Stack:', error instanceof Error ? error.stack : 'No stack');
    }
  }

  /**
   * Manually trigger site detection (useful for testing)
   */
  async detectNow(): Promise<void> {
    await this.detectAndSetSiteFromUrl(this.router.url);
  }

}
