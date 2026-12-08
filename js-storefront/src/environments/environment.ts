import {
  getSiteContext,
  DEFAULT_SITE_KEY,
  getAllBaseSites,
  getAllLanguages,
  getAllCurrencies,
  OCC_BASE_URL
} from '../app/config/site-context.config';

// Use default site for initial load - Spartacus will fetch site-specific config from backend
const defaultSite = getSiteContext(DEFAULT_SITE_KEY);

export const environment = {
  production: false,
  OCC_BASE_URL,
  BASEURL: defaultSite.baseUrl,
  PREFIX: '/occ/v2/',
  BASE_SITE: getAllBaseSites(), // All available sites
  ORIGIN: 'https://cxstore.knackintradev.com:4200',
  gtmId: 'GTM-Test',
  oauth: {
    client_id: defaultSite.oAuthClientId,
  },
  // Multi-site configuration - all languages and currencies
  // Spartacus needs to know about all possible values for URL routing
  multiSite: {
    languages: getAllLanguages(), // All languages from all sites
    currencies: getAllCurrencies(), // All currencies from all sites
    defaultLanguage: defaultSite.defaultLanguage,
    defaultCurrency: defaultSite.defaultCurrency
  }
};