# Hamilton Storefront Internationalization (i18n) Setup

## Overview

The Hamilton Storefront has been configured to support multiple languages with **German (de)** as the default language for the Hamilton site and **English (en)** as the fallback language globally.

## Directory Structure

```
src/assets/i18n/
├── en/                           # English translations
│   ├── common.json              # Spartacus common translations
│   ├── user.json                # Spartacus user module
│   ├── cart.json                # Cart translations
│   ├── checkout.json            # Checkout translations
│   ├── product.json             # Product translations
│   ├── payment.json             # Payment module
│   ├── deliveryMode.json        # Delivery mode
│   ├── myAccount.json           # My Account
│   ├── hamilton-custom.json      # Custom Hamilton app strings
│   └── hamilton-features.json    # Hamilton feature translations
│
├── de/                           # German translations (Deutsch)
│   ├── common.json              # Spartacus common translations
│   ├── user.json                # Spartacus user module
│   ├── cart.json                # Cart translations
│   ├── checkout.json            # Checkout translations
│   ├── product.json             # Product translations
│   ├── payment.json             # Payment module
│   ├── deliveryMode.json        # Delivery mode
│   ├── myAccount.json           # My Account
│   ├── hamilton-custom.json      # Custom Hamilton app strings (German)
│   └── hamilton-features.json    # Hamilton feature translations (German)
│
├── en.json                       # Combined English translations
└── de.json                       # Combined German translations
```

## Language Support by Site

### Sites with English (en) as Default
- `electronics-spa` - **en, de**
- `electronics-spa-standalone` - **en, de**
- `powertools-spa` - **en, de, ca**
- `powertools-spa-standalone` - **en, de, ca**
- `apparel-uk-spa` - **en, de**

### Sites with German (de) as Default
- `hamilton` - **de, en** (German is primary, English is fallback)

## Configuration Files

### 1. Site Context Configuration
**File**: `src/app/config/site-context.config.ts`

- Defines which languages are available for each site
- Sets the default language per site (Hamilton defaults to 'de')
- Maps languages to currencies (e.g., de → EUR)

```typescript
'hamilton': {
  languageCurrencyMap: [
    { language: 'de', currency: 'EUR' },  // Primary
    { language: 'en', currency: 'EUR' },  // Fallback
  ],
  defaultLanguage: 'de',  // German is default
  defaultCurrency: 'EUR',
}
```

### 2. I18n Configuration Factory
**File**: `src/app/config/i18n-config.factory.ts`

- Creates the main i18n configuration
- Registers base Spartacus translations (en, de) from @spartacus/assets
- Sets up translation chunks configuration

### 3. Translation Loader Service
**File**: `src/app/config/i18n-init.ts`

- Automatically loads translation JSON files at runtime
- Listens for language changes via Spartacus TranslationService
- Loads feature-specific translations dynamically
- Provides fallback mechanism for missing translations

### 4. Immediate Site Context Configuration
**File**: `src/app/config/immediate-site-context-config.ts`

- Runs synchronously during app initialization
- Sets initial language based on URL or site's default language
- Ensures language context is available before async operations

## Translation Files

### Custom Hamilton Translations

#### hamilton-custom.json
- App title and description
- Header and footer text
- Navigation menu items
- Generic messages (welcome, error, success, etc.)

#### hamilton-features.json
- Cart feature strings
- Checkout feature strings
- Product feature strings

### Spartacus Base Translations
Extracted from `@spartacus/assets`:
- **common.json** - Global UI labels
- **user.json** - User account and authentication
- **cart.json** - Shopping cart
- **checkout.json** - Checkout process
- **payment.json** - Payment methods
- **product.json** - Product display
- And more...

## How It Works

### 1. App Initialization
```
App starts
  ↓
getImmediateSiteContextConfig() runs (synchronous)
  ↓
Detects site from URL, sets default language
  ↓
Spartacus loads with English + German resources
  ↓
TranslationLoaderService initializes
```

### 2. Language Detection
```
User visits /hamilton → default language = de (German)
User visits /electronics-spa → default language = en (English)
User can switch languages using Spartacus language selector
```

### 3. Translation Resolution
```
Request for 'button.addToCart':
  1. Check current language resources (de)
  2. If found → return German string
  3. If not found → check English fallback (en)
  4. If not found → return key itself as fallback
```

## Usage in Templates

### Using Spartacus translate Pipe

```html
<!-- English: "Add to Cart" →German: "In den Warenkorb" -->
<button>{{ 'cart.addToCart' | cxTranslate }}</button>

<!-- With parameters -->
<p>{{ 'common.welcome' | cxTranslate: { name: userName } }}</p>
```

### Using TranslationService in Components

```typescript
import { TranslationService } from '@spartacus/core';

export class MyComponent {
  constructor(private translationService: TranslationService) {}

  ngOnInit() {
    // Get current language
    this.translationService.getActive().subscribe(lang => {
      console.log('Current language:', lang);
    });

    // Change language
    this.translationService.setActive('de');
  }
}
```

## Adding New Translations

### 1. Add to JSON Files
Add your translation to both English and German files:

```json
// src/assets/i18n/en/hamilton-custom.json
{
  "myFeature": {
    "title": "My Feature",
    "description": "Feature description"
  }
}

// src/assets/i18n/de/hamilton-custom.json
{
  "myFeature": {
    "title": "Meine Funktion",
    "description": "Funktionsbeschreibung"
  }
}
```

### 2. Use in Template
```html
<h1>{{ 'myFeature.title' | cxTranslate }}</h1>
<p>{{ 'myFeature.description' | cxTranslate }}</p>
```

## Supported Languages

| Code | Language | Status | Default For |
|------|----------|--------|------------|
| `en` | English | ✅ Supported | Most sites |
| `de` | German (Deutsch) | ✅ Supported | Hamilton site |
| `ca` | Canadian French | ✅ Supported (partial) | powertools-spa sites |

## Key Features

✅ **Dual Language Support** - English and German fully implemented
✅ **Site-Specific Defaults** - Each site can have its own default language
✅ **Dynamic Loading** - Translations loaded at runtime from JSON files
✅ **Fallback Mechanism** - English fallback for missing German translations
✅ **Feature-Based Organization** - Translations organized by feature
✅ **Easy Maintenance** - JSON format is simple to edit and manage
✅ **Spartacus Integration** - Works seamlessly with Spartacus framework

## Testing

### Test German Language on Hamilton Site
```
1. Navigate to http://localhost:4200/hamilton
2. Verify default language is German (de)
3. Check that German strings appear in:
   - Navigation (Startseite, Produkte, Warenkorb)
   - Buttons (In den Warenkorb, Speichern)
   - Labels (E-Mail-Adresse, Vollständiger Name)
```

### Test Language Switching
```
1. Use Spartacus language selector
2. Switch between en and de
3. Verify UI updates immediately
4. Check browser console for any missing translation warnings
```

## Troubleshooting

### Issue: German strings not showing on Hamilton site
**Solution**: Check that:
1. `defaultLanguage: 'de'` is set in `site-context.config.ts` for Hamilton
2. Translation JSON files exist in `src/assets/i18n/de/`
3. TranslationLoaderService is initialized in app.module.ts
4. Check browser console for 404 errors on translation files

### Issue: Missing translation warnings in console
**Solution**: Ensure all translation keys used in templates exist in both en.json and de.json files

### Issue: Language not switching with language selector
**Solution**: 
1. Verify language is in the site's `languageCurrencyMap`
2. Check that BaseSiteService is properly initialized
3. Confirm TranslationService language change is working

## Future Enhancements

- [ ] Add more language support (fr, es, etc.)
- [ ] Implement language detection based on browser locale
- [ ] Add translation management UI
- [ ] Set up automatic translation service integration
- [ ] Create German translations for all feature modules

## References

- [Spartacus i18n Documentation](https://sap.github.io/spartacus-docs/internationalization-i18n/)
- [Angular i18n](https://angular.io/guide/i18n-common)
- [Translation JSON Structure](./en.json)
