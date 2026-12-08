import { Config, WindowRef } from '@spartacus/core';
import { getBaseSiteFromUrl, getSiteContext } from './site-context.config';

/**
 * Get immediate static site context configuration based on URL
 * This runs SYNCHRONOUSLY during app initialization to provide initial baseSite
 * DynamicContextConfigInitializer will update it asynchronously with API data
 */
export function getImmediateSiteContextConfig(windowRef: WindowRef): Config {
  const fullUrl = windowRef.isBrowser() ? (windowRef.location?.href?.toLowerCase() || '') : '';
  const matchedSite = getBaseSiteFromUrl(fullUrl);
  const siteConfig = getSiteContext(matchedSite);
  const languages = siteConfig.languageCurrencyMap.map(m => m.language);
  const currencies = siteConfig.languageCurrencyMap.map(m => m.currency);
  
  // Extract language from URL if present, otherwise use site's default language
  const urlLang = fullUrl.split('/').find(p => languages.includes(p)) || siteConfig.defaultLanguage || languages[0];

  console.log('[Immediate Config] BaseSite:', matchedSite);
  console.log('[Immediate Config] Languages:', languages);
  console.log('[Immediate Config] Currencies:', currencies);
  console.log('[Immediate Config] Default Language:', siteConfig.defaultLanguage);
  console.log('[Immediate Config] Fallback Lang:', urlLang);

  return {
    context: {
      baseSite: [matchedSite],
      language: languages,
      currency: currencies,
      urlParameters: ['baseSite', 'language', 'currency'],
    },
    i18n: {
      fallbackLang: urlLang,
    },
  };
}
