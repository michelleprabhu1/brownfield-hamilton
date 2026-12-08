# Multi-Site Configuration

This implementation provides multi-site support for the Spartacus storefront, allowing different sites to have their own:
- Base site ID
- Backend URL
- Languages
- Currencies
- OAuth client ID

## Files Created

### 1. `src/environments/multi-site.ts`
Defines all site configurations with their specific settings:
- `SITE_CONFIGS`: Object containing all site configurations
- `getCurrentSite()`: Detects current site from URL
- `getSiteConfig()`: Returns configuration for a specific site

### 2. `src/app/config/site-aware-occ-endpoint.ts`
Provides site-specific OCC backend configuration:
- Dynamically returns baseUrl based on current site
- Configures CSRF endpoints

### 3. `src/app/config/site-aware-auth-config.ts`
Provides site-specific OAuth configuration:
- Dynamically returns client_id based on current site
- Configures OAuth endpoints and PKCE flow

## How It Works

1. **Environment files** (`environment.ts` & `environment.prod.ts`) import `getSiteConfig()` to get current site configuration
2. **Spartacus configuration** uses `getSiteAwareOccConfig()` and `getSiteAwareAuthConfig()` to provide site-specific settings
3. **Site detection** happens via URL pattern matching in `getCurrentSite()`

## Adding a New Site

Edit `src/environments/multi-site.ts` and add your site to `SITE_CONFIGS`:

\`\`\`typescript
'your-site-spa': {
  baseSite: 'your-site-spa',
  baseUrl: 'https://your-backend.com:9002',
  languages: ['en', 'fr'],
  currencies: ['USD', 'EUR'],
  defaultLanguage: 'en',
  defaultCurrency: 'USD',
  oauth: {
    client_id: 'your_client_id',
    client_secret: ''
  }
}
\`\`\`

## Site Detection

The `getCurrentSite()` function detects the active site by:
1. Checking hostname (e.g., `electronics.example.com` → `electronics-spa`)
2. Checking pathname (e.g., `/electronics-spa/...` → `electronics-spa`)
3. Falling back to default site (`electronics-spa`)

## Testing Different Sites

### Option 1: URL Path
Visit: `http://localhost:4200/apparel-spa`

### Option 2: Hostname (requires hosts file modification)
1. Add to hosts file: `127.0.0.1 apparel.localhost`
2. Visit: `http://apparel.localhost:4200`

## Backend Configuration

Ensure your SAP Commerce backend has:
1. OAuth clients configured for each site
2. CORS configuration allowing your storefronts
3. Base sites properly set up with stores, languages, and currencies
