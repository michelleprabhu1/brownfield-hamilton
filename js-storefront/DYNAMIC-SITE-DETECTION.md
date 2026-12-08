# Dynamic Multi-Site Configuration - Complete Solution

## Problem Solved
When navigating between different baseSites (e.g., from `electronics-spa` to `apparel-uk-spa`), the app was not updating the language and currency context. It was keeping the previous site's settings.

## Root Cause
`ConfigInitializer` only runs ONCE at app startup, not on navigation changes within the SPA.

## Solution Architecture

### 1. **DynamicSiteDetectorService** (NEW)
- **Purpose**: Actively watches URL changes via Angular Router
- **Triggers**: On every navigation (NavigationEnd event)
- **Actions**: 
  - Detects baseSite from URL path
  - Updates Spartacus's active baseSite via `BaseSiteService`
  - Updates active language via `LanguageService`
  - Updates active currency via `CurrencyService`
  - Auto-redirects incomplete URLs (e.g., `/apparel-uk-spa` → `/apparel-uk-spa/en/GBP`)

### 2. **APP_INITIALIZER Provider**
- Starts `DynamicSiteDetectorService` at app initialization
- Ensures detection runs on initial load AND all subsequent navigations

### 3. **Site Context Config** (`site-context.config.ts`)
- Static configuration mapping baseSites to their settings
- Each site defines: baseUrl, oAuthClientId, language-currency mappings

### 4. **SiteAwareConfigService** (EXISTING)
- Reacts to baseSite changes
- Provides observables for site-specific config
- Used by other services (e.g., `DynamicAuthConfigService`)

## How It Works

### Initial Load: `http://localhost:4200/apparel-uk-spa`

1. **APP_INITIALIZER** runs → `DynamicSiteDetectorService.initialize()`
2. **Detector** analyzes URL path: `['apparel-uk-spa']`
3. **Matches** `apparel-uk-spa` in `site-context.config.ts`
4. **Sets Spartacus context**:
   - `BaseSiteService.setActive('apparel-uk-spa')`
   - `LanguageService.setActive('en')`
   - `CurrencyService.setActive('GBP')`
5. **Auto-redirects** to `/apparel-uk-spa/en/GBP`

### Navigation: User clicks link to `/powertools-spa`

1. **Angular Router** emits `NavigationEnd` event
2. **Detector** catches event and analyzes new URL: `['powertools-spa']`
3. **Detects** baseSite changed from `apparel-uk-spa` → `powertools-spa`
4. **Updates Spartacus context**:
   - `BaseSiteService.setActive('powertools-spa')`
   - `LanguageService.setActive('en')`
   - `CurrencyService.setActive('USD')`
5. **Auto-redirects** to `/powertools-spa/en/USD`
6. **SiteAwareConfigService** reacts to baseSite change
7. **DynamicAuthConfigService** updates OAuth client

## URL Patterns Supported

| User enters | Detector does | Final URL |
|-------------|---------------|-----------|
| `/apparel-uk-spa` | Detects site, uses defaults | `/apparel-uk-spa/en/GBP` |
| `/apparel-uk-spa/en/GBP` | Detects all from URL | `/apparel-uk-spa/en/GBP` |
| `/powertools-spa` | Detects site, uses defaults | `/powertools-spa/en/USD` |
| `/electronics-spa/en/USD/products` | Detects all, preserves path | `/electronics-spa/en/USD/products` |

## Key Files

### Created
- `dynamic-site-detector.service.ts` - Core detection logic
- `dynamic-site-detector.provider.ts` - APP_INITIALIZER setup
- `dynamic-occ-endpoints.service.ts` - Dynamic OCC base URLs

### Modified
- `spartacus-configuration.module.ts` - Added DYNAMIC_SITE_DETECTOR_PROVIDER

### Existing (Used)
- `site-context.config.ts` - Site definitions
- `site-aware-config.service.ts` - Reactive site config

## Testing

### Test Case 1: Direct Navigation
```
1. Navigate to: http://localhost:4200/apparel-uk-spa
2. Expected: URL becomes /apparel-uk-spa/en/GBP
3. Expected: Console shows "BaseSite set to: apparel-uk-spa"
4. Expected: Console shows "Currency set to: GBP"
```

### Test Case 2: Site Switching
```
1. Start at: /electronics-spa/en/USD
2. Navigate to: /apparel-uk-spa
3. Expected: URL becomes /apparel-uk-spa/en/GBP
4. Expected: Currency changes from USD → GBP
5. Expected: Console shows baseSite change detection
```

### Test Case 3: With Explicit Context
```
1. Navigate to: /apparel-uk-spa/en/GBP/products
2. Expected: URL stays the same
3. Expected: Context extracted from URL
4. Expected: Products page loads with GBP pricing
```

## Console Output (Expected)

When navigating to `/apparel-uk-spa`:

```
[Dynamic Site Detector] Analyzing URL: /apparel-uk-spa
[Dynamic Site Detector] ✓ Detected baseSite: apparel-uk-spa
[Dynamic Site Detector] Updating Spartacus context for: apparel-uk-spa
[Dynamic Site Detector] ✓ BaseSite set to: apparel-uk-spa
[Dynamic Site Detector] ✓ Language set to: en
[Dynamic Site Detector] ✓ Currency set to: GBP
[Dynamic Site Detector] Redirecting to complete URL: /apparel-uk-spa/en/GBP
[Dynamic Site Detector] Context updated: { baseSite: 'apparel-uk-spa', language: 'en', currency: 'GBP', baseUrl: 'https://98.90.249.128:9002' }
```

## Benefits

✅ **Real-time detection** - Works on every navigation, not just app startup
✅ **Automatic redirection** - Clean URLs with proper lang/currency
✅ **Type-safe** - Uses defined site configurations
✅ **SSR-compatible** - Works with server-side rendering
✅ **Maintainable** - All site configs in one place
✅ **Reactive** - Other services automatically update when baseSite changes

## Troubleshooting

### Issue: Still shows wrong currency after navigation
**Check**: Console logs - is detector detecting the baseSite change?
**Fix**: Ensure DYNAMIC_SITE_DETECTOR_PROVIDER is in module providers

### Issue: Redirect not happening
**Check**: Is baseSite name in site-context.config.ts exactly matching URL?
**Fix**: Verify baseSite name is lowercase and matches config keys

### Issue: OCC calls going to wrong backend
**Check**: Does site-context.config.ts have correct baseUrl for each site?
**Fix**: Update baseUrl in site config for the specific baseSite

## Next Steps (Optional Enhancements)

1. **Dynamic OCC Interceptor** - Intercept HTTP requests and inject correct baseUrl per request
2. **Pre-load site configs** - Fetch site configs from backend API instead of static config
3. **URL validation** - Validate language/currency are valid for the baseSite before setting
4. **Analytics tracking** - Track site switches for analytics
