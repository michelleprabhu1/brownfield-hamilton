# Dynamic Multi-Site Context Configuration

## Overview

This implementation provides a **completely dynamic, SSR-friendly multi-site configuration system** for SAP Spartacus that:

- ✅ Maps base sites to their language-currency combinations
- ✅ Dynamically provides site-specific OAuth client IDs  
- ✅ Works without hardcoded URL parsing or route segment checking
- ✅ Pure reactive Angular service-based approach
- ✅ Fully scalable for different languages, base sites, and currencies
- ✅ SSR-compatible

## Architecture

### Files Created

#### 1. `src/app/config/site-context.config.ts`
**Pure configuration file** containing all site definitions:
```typescript
export const SITE_CONTEXT_MAP: Record<string, SiteContextConfig> = {
  'electronics-spa': {
    baseSite: 'electronics-spa',
    baseUrl: 'https://98.90.249.128:9002',
    oAuthClientId: 'mobile_android_public_electronics',
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
  'powertools-spa': {
    baseSite: 'powertools-spa',
    baseUrl: 'https://98.90.249.128:9002',
    oAuthClientId: 'mobile_android_public_powertools',
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
      { language: 'ca', currency: 'CAD' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
};
```

#### 2. `src/app/config/site-aware-config.service.ts`
**Dynamic Angular service** that:
- Subscribes to `BaseSiteService` to detect active site changes
- Provides reactive observables for site-specific configuration
- Updates automatically when user navigates between sites
- Works in both browser and SSR contexts

## How It Works

### Language-Currency Mapping

Each site defines its **language-currency pairs**:

**powertools-spa example:**
```typescript
languageCurrencyMap: [
  { language: 'en', currency: 'USD' },  // English → USD
  { language: 'ca', currency: 'CAD' },  // Canada → CAD
]
```

When a user visits `/powertools-spa/en/USD`:
1. Spartacus detects `baseSite=powertools-spa`, `language=en`
2. `SiteAwareConfigService` subscribes to `BaseSiteService.getActive()`
3. Service looks up `SITE_CONTEXT_MAP['powertools-spa']`
4. Finds mapping: `{ language: 'en', currency: 'USD' }`
5. Provides OAuth client: `'mobile_android_public_powertools'`

When user switches to `/powertools-spa/ca/CAD`:
1. Spartacus detects `language=ca`
2. Service automatically finds mapping: `{ language: 'ca', currency: 'CAD' }`
3. OAuth client remains: `'mobile_android_public_powertools'`

### Dynamic OAuth Client Switching

Each site gets its own OAuth client:
```typescript
'electronics-spa' → oAuthClientId: 'mobile_android_public_electronics'
'powertools-spa'  → oAuthClientId: 'mobile_android_public_powertools'
```

The service reactively updates when the active site changes.

## Adding a New Site

### Step 1: Add Site Configuration

Edit `src/app/config/site-context.config.ts`:

```typescript
export const SITE_CONTEXT_MAP: Record<string, SiteContextConfig> = {
  // ... existing sites ...
  
  'my-new-site-spa': {
    baseSite: 'my-new-site-spa',
    baseUrl: 'https://backend.example.com:9002',
    oAuthClientId: 'mobile_android_public_mynewsite',
    languageCurrencyMap: [
      { language: 'en', currency: 'USD' },
      { language: 'de', currency: 'EUR' },
      { language: 'ja', currency: 'JPY' },
    ],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
  },
};
```

### Step 2: That's It!

No code changes needed. The system automatically:
- Detects the new site from the URL
- Loads its configuration
- Maps languages to currencies
- Uses the correct OAuth client

## Testing Different Sites

### Electronics Site (Single Language)
```
URL: http://localhost:4200/electronics-spa/en/USD
Result: EN only, USD only, OAuth: mobile_android_public_electronics
```

### Powertools Site (Multi-Language)
```
URL: http://localhost:4200/powertools-spa/en/USD
Result: EN selected, USD, OAuth: mobile_android_public_powertools

URL: http://localhost:4200/powertools-spa/ca/CAD
Result: CA selected, CAD, OAuth: mobile_android_public_powertools
```

## SSR Compatibility

The system is fully SSR-friendly:

1. **Initial Load**: Uses `DEFAULT_SITE_KEY` configuration
2. **Browser Hydration**: `SiteAwareConfigService` subscribes to `BaseSiteService`
3. **Dynamic Updates**: Service reacts to site changes without page reload
4. **No Window Dependencies**: All URL detection happens through Spartacus's `BaseSiteService`

## Key Features

### ✅ No Hardcoded URL Parsing
- Uses Spartacus's `BaseSiteService` for site detection
- No manual pathname inspection or segment extraction
- Works with Spartacus's built-in routing

### ✅ Pure Reactive Approach
- Observable-based configuration
- Updates automatically on site changes
- Compatible with Angular's change detection

### ✅ Scalable Configuration
- Single source of truth: `SITE_CONTEXT_MAP`
- Add sites by editing one config object
- No service code changes needed

### ✅ Language-Currency Mapping
```typescript
getCurrencyForLanguage('powertools-spa', 'ca') // Returns 'CAD'
getCurrencyForLanguage('powertools-spa', 'en') // Returns 'USD'
```

## Service Usage

### In Components
```typescript
constructor(private siteAwareConfig: SiteAwareConfigService) {}

ngOnInit() {
  // Get current OAuth client
  this.siteAwareConfig.getOAuthClientId$().subscribe(clientId => {
    console.log('Active OAuth client:', clientId);
  });
  
  // Get language-currency mappings
  this.siteAwareConfig.getLanguageCurrencyMap$().subscribe(mappings => {
    console.log('Available lang-curr pairs:', mappings);
  });
}
```

### In Services
```typescript
constructor(private siteAwareConfig: SiteAwareConfigService) {}

loadData() {
  const config = this.siteAwareConfig.getCurrentSiteConfig();
  console.log('Current site:', config.baseSite);
  console.log('OAuth client:', config.oAuthClientId);
}
```

## Backend Requirements

Ensure your SAP Commerce backend has:

1. **OAuth Clients Configured**: One per site
   ```
   mobile_android_public_electronics
   mobile_android_public_powertools
   mobile_android_public_apparel
   ```

2. **Base Sites Configured**: With proper language/currency associations
   ```
   electronics-spa → stores: electronics → languages: [en], currencies: [USD]
   powertools-spa  → stores: powertools → languages: [en, ca], currencies: [USD, CAD]
   ```

3. **CORS Configuration**: Allow your storefront origins

## Migration from Old System

If you had hardcoded site detection, remove:
- ❌ `getCurrentSite()` functions with URL parsing
- ❌ `window.location.pathname` checks
- ❌ Manual segment extraction logic

Replace with:
- ✅ Inject `SiteAwareConfigService`
- ✅ Subscribe to reactive observables
- ✅ Let Spartacus handle site detection

## Troubleshooting

### Language/Currency Not Showing
- Check `languageCurrencyMap` has the combination
- Verify backend has the language/currency configured for that site

### OAuth Client Not Switching
- Confirm `oAuthClientId` is unique per site in `SITE_CONTEXT_MAP`
- Check backend has the OAuth client registered

### Site Not Loading
- Ensure `baseSite` value matches backend configuration exactly
- Verify `baseUrl` is correct and accessible
