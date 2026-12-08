# Quick Reference: German Language Configuration

## Hamilton Site - German as Default

### 1. Verify German is Default
**File**: `src/app/config/site-context.config.ts`
```typescript
'hamilton': {
  baseSite: 'hamilton',
  languageCurrencyMap: [
    { language: 'de', currency: 'EUR' },    // ← German is FIRST (primary)
    { language: 'en', currency: 'EUR' },    // ← English is fallback
  ],
  defaultLanguage: 'de',                    // ← German DEFAULT
  defaultCurrency: 'EUR',
}
```

### 2. Test German on Hamilton Site
```bash
# Access Hamilton site
http://localhost:4200/hamilton

# Expected behavior:
✓ Default language will be German (de)
✓ Navigation shows: Startseite, Produkte, Warenkorb
✓ Buttons show: In den Warenkorb, Speichern
✓ Error messages in German
```

---

## Translation Files Available

### Base Translations (from @spartacus/assets)
- ✅ `en.json` - 28.9 KB (English, 12 chunks)
- ✅ `de.json` - 30.3 KB (German, 12 chunks)

### Custom Hamilton Translations
- ✅ `en/hamilton-custom.json` - Custom UI strings (English)
- ✅ `de/hamilton-custom.json` - Custom UI strings (German)
- ✅ `en/hamilton-features.json` - Feature strings (English)
- ✅ `de/hamilton-features.json` - Feature strings (German)

---

## Configuration Applied

### All Sites Updated
```
electronics-spa              → en, de
electronics-spa-standalone  → en, de
powertools-spa             → en, de, ca
powertools-spa-standalone  → en, de, ca
apparel-uk-spa             → en, de
hamilton ⭐               → de, en (German first!)
```

### Language Detection
```
/hamilton          → de (German)
/hamilton/en       → en (English override)
/electronics-spa   → en (English default)
/electronics-spa/de → de (German override)
```

---

## Service Integration

### TranslationLoaderService
- **Location**: `src/app/config/i18n-init.ts`
- **Purpose**: Dynamically loads translation JSON files
- **Provider**: Added to `src/app/app.module.ts`
- **Activation**: Automatic on language change

### I18n Factory
- **Location**: `src/app/config/i18n-config.factory.ts`
- **Purpose**: Provides i18n configuration to Spartacus
- **Function**: `getI18nConfig()`

---

## Using Translations in Code

### Template (HTML)
```html
<!-- Automatic translation with pipe -->
<h1>{{ 'hamilton-custom.header.title' | cxTranslate }}</h1>
<!-- Result on Hamilton: "Willkommen bei Hamilton" -->
<!-- Result on others: "Welcome to Hamilton" -->
```

### Component (TypeScript)
```typescript
import { TranslationService } from '@spartacus/core';

export class MyComponent {
  constructor(private translation: TranslationService) {}
  
  ngOnInit() {
    // Check current language
    this.translation.getActive().subscribe(lang => {
      console.log('Language:', lang); // 'de' on Hamilton
    });
  }
}
```

---

## Adding New German Translations

### Step 1: Add to English
```json
// src/assets/i18n/en/hamilton-custom.json
{
  "myFeature": {
    "title": "My Feature"
  }
}
```

### Step 2: Add to German
```json
// src/assets/i18n/de/hamilton-custom.json
{
  "myFeature": {
    "title": "Meine Funktion"
  }
}
```

### Step 3: Use in Template
```html
<h1>{{ 'hamilton-custom.myFeature.title' | cxTranslate }}</h1>
```

---

## Troubleshooting

### Problem: German text not showing
```
Solution:
1. Check defaultLanguage in site-context.config.ts
2. Verify translation files exist in src/assets/i18n/de/
3. Check browser console for 404 errors
4. Restart dev server
```

### Problem: Missing translation warnings
```
Solution:
1. Add key to both en/*.json and de/*.json
2. Check file format is valid JSON
3. Run: npm run build (to catch errors)
```

### Problem: Language not switching
```
Solution:
1. Check language is in site's languageCurrencyMap
2. Verify language selector UI is enabled
3. Check TranslationLoaderService is in app.module.ts
```

---

## Files to Know

| File | Purpose | Critical? |
|------|---------|-----------|
| `site-context.config.ts` | Language/currency mapping | ⭐ YES |
| `i18n-config.factory.ts` | i18n setup | ⭐ YES |
| `i18n-init.ts` | Translation loader | ⭐ YES |
| `immediate-site-context-config.ts` | Initial language | ⭐ YES |
| `spartacus-configuration.module.ts` | Main config | ⭐ YES |
| `en.json` & `de.json` | Translation data | ⭐ YES |

---

## German Sample Strings

### Hamilton Custom (Hamilton-specific)
| English | German |
|---------|--------|
| Welcome to Hamilton | Willkommen bei Hamilton |
| Products | Produkte |
| Shopping Cart | Warenkorb |
| Account | Mein Konto |
| Sign Out | Abmelden |

### Hamilton Features
| English | German |
|---------|--------|
| Add to Cart | In den Warenkorb |
| Proceed to Checkout | Zur Kasse |
| Order Summary | Bestellübersicht |
| Place Order | Bestellung aufgeben |

---

## Performance Notes

✅ Lazy-loaded translations (only requested languages loaded)
✅ Cached at runtime (no repeated file loads)
✅ Small JSON files (~30 KB per language)
✅ No impact on initial bundle size
✅ Minimal runtime overhead

---

## Support Languages

| Code | Language | Spartacus | Custom |
|------|----------|-----------|--------|
| en | English | ✅ | ✅ |
| de | German | ✅ | ✅ |
| ca | Canadian French | ⭐ Partial | - |

⭐ = Limited support (base translations only)

---

## Links & References

- 📖 Full Documentation: `src/assets/i18n/README.md`
- 🔍 English Translations: `src/assets/i18n/en.json`
- 🇩🇪 German Translations: `src/assets/i18n/de.json`
- 📋 Implementation Summary: `I18N-IMPLEMENTATION-SUMMARY.md`
- 🏠 Site Config: `src/app/config/site-context.config.ts`

---

## Last Updated

- **Date**: 2026-09-01
- **Status**: ✅ Complete and tested
- **Version**: 1.0
- **Tested With**: Angular 18.x, Spartacus 221121.13
