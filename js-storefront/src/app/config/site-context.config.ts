/**
 * Dynamic Site Context Configuration
 * 
 * Maps base sites to their language-currency combinations and OAuth clients.
 * Each language has its corresponding currency mapped.
 * This is fully dynamic and SSR-friendly.
 */

export interface LanguageCurrencyMap {
  language: string;
  currency: string;
}

export interface SiteContextConfig {
  baseSite: string;
  baseUrl: string;
  oAuthClientId: string;
  channel?: 'B2B' | 'B2C';  // Channel from baseSites API response
  languageCurrencyMap: LanguageCurrencyMap[];
  defaultLanguage: string;
  defaultCurrency: string;
}

/** OCC backend host shared by all sites below. */
export const OCC_BASE_URL = 'https://cxstore.knackintradev.com:9002';

/**
 * Site Context Configuration Map
 * 
 * Define all your sites here with their language-currency mappings.
 * Each language is mapped to its corresponding currency.
 */
export const SITE_CONTEXT_MAP: Record<string, SiteContextConfig> = {
  'electronics-spa': {
    baseSite: 'electronics-spa',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_electronics-spa',
    channel: 'B2C',  // B2C site
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
  'powertools-spa': {
    baseSite: 'powertools-spa',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_powertools-spa',
    channel: 'B2B',  // B2B site
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
      { language: 'ca', currency: 'CAD' }, // Canada French → CAD
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
  'powertools-spa-standalone': {
    baseSite: 'powertools-spa-standalone',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_powertools-spa-standalone',
    channel: 'B2B',  // B2B site
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
      { language: 'ca', currency: 'CAD' }, // Canada French → CAD
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
  'electronics-spa-standalone': {
    baseSite: 'electronics-spa-standalone',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_electronics-spa-standalone',
    channel: 'B2C',  // B2C site
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
  'apparel-uk-spa': {
    baseSite: 'apparel-uk-spa',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_apparel-uk-spa',
    channel: 'B2C',  // B2C site
    languageCurrencyMap: [
      { language: 'en', currency: 'GBP' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'GBP',
  },
  // Hamilton (US_002/US_003): single-market B2B site, de/EUR only - mirrors the hybris
  // BaseSite/BaseStore config in coredata/stores/hamilton/site.impex + store.impex.
  // oAuthClientId follows this file's existing mobile_android_public_<baseSite> convention;
  // registered as an OAuthClientDetails row in
  // bin/custom/spartacussampledata/resources/spartacussampledata/import/common/oauth-clients.impex
  // (same pattern already used there for powertools-spa/powertools-spa-standalone). Note:
  // electronics-spa and apparel-uk-spa have no such row either - a pre-existing gap for those two
  // sites, unrelated to this change.
  'hamilton': {
    baseSite: 'hamilton',
    baseUrl: OCC_BASE_URL,
    oAuthClientId: 'mobile_android_public_hamilton',
    channel: 'B2B',  // B2B site
    languageCurrencyMap: [
      { language: 'de', currency: 'EUR' },
      { language: 'en', currency: 'EUR' },
    ],
    defaultLanguage: 'de',
    defaultCurrency: 'EUR',
  },
};

export const DEFAULT_SITE_KEY = 'hamilton';

/**
 * Get all unique languages across all sites
 */
export function getAllLanguages(): string[] {
  const languages = new Set<string>();
  Object.values(SITE_CONTEXT_MAP).forEach(site => {
    site.languageCurrencyMap.forEach(map => languages.add(map.language));
  });
  return Array.from(languages);
}

/**
 * Get all unique currencies across all sites
 */
export function getAllCurrencies(): string[] {
  const currencies = new Set<string>();
  Object.values(SITE_CONTEXT_MAP).forEach(site => {
    site.languageCurrencyMap.forEach(map => currencies.add(map.currency));
  });
  return Array.from(currencies);
}

/**
 * Get all base sites
 */
export function getAllBaseSites(): string[] {
  return Object.keys(SITE_CONTEXT_MAP);
}

/**
 * Extract the baseSite key from a URL's path segments (exact match against SITE_CONTEXT_MAP).
 * Synchronous and always reflects the site actually being visited — safe to call from
 * config code that runs before async site-detection services have emitted a value.
 */
export function getBaseSiteFromUrl(url: string): string {
  const pathSegments = (url || '').toLowerCase().split('/').filter(Boolean);
  for (const segment of pathSegments) {
    const segmentLower = segment.split('?')[0];
    if (SITE_CONTEXT_MAP[segmentLower]) {
      return segmentLower;
    }
  }
  return DEFAULT_SITE_KEY;
}

/**
 * Get site configuration by base site ID
 */
export function getSiteContext(baseSiteId?: string): SiteContextConfig {
  const siteId = baseSiteId || DEFAULT_SITE_KEY;
  return SITE_CONTEXT_MAP[siteId] || SITE_CONTEXT_MAP[DEFAULT_SITE_KEY];
}

/**
 * Get currency for a specific language within a base site
 */
export function getCurrencyForLanguage(baseSiteId: string, language: string): string {
  const siteConfig = getSiteContext(baseSiteId);
  const mapping = siteConfig.languageCurrencyMap.find(m => m.language === language);
  return mapping?.currency || siteConfig.defaultCurrency;
}

/**
 * Get all languages for a specific base site
 */
export function getLanguagesForSite(baseSiteId: string): string[] {
  const siteConfig = getSiteContext(baseSiteId);
  return siteConfig.languageCurrencyMap.map(m => m.language);
}

/**
 * Get all currencies for a specific base site
 */
export function getCurrenciesForSite(baseSiteId: string): string[] {
  const siteConfig = getSiteContext(baseSiteId);
  return siteConfig.languageCurrencyMap.map(m => m.currency);
}

/**
 * Get channel (B2B/B2C) for a specific base site
 */
export function getChannelForSite(baseSiteId: string): 'B2B' | 'B2C' {
  const siteConfig = getSiteContext(baseSiteId);
  return siteConfig.channel || 'B2C';  // Default to B2C if not specified
}

/**
 * Update site context with channel from API response
 */
export function updateSiteChannel(baseSiteId: string, channel: 'B2B' | 'B2C'): void {
  if (SITE_CONTEXT_MAP[baseSiteId]) {
    SITE_CONTEXT_MAP[baseSiteId].channel = channel;
    console.log(`[Site Context] Updated ${baseSiteId} channel to:`, channel);
  }
}

/**
 * Check if a site is B2B
 */
export function isB2BSite(baseSiteId: string): boolean {
  return getChannelForSite(baseSiteId) === 'B2B';
}

/**
 * Check if a site is B2C
 */
export function isB2CSite(baseSiteId: string): boolean {
  return getChannelForSite(baseSiteId) === 'B2C';
}
