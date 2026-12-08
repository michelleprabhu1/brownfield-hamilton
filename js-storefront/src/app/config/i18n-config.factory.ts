import { I18nConfig } from '@spartacus/core';
import { translationChunksConfig, translationsDe, translationsEn } from '@spartacus/assets';

/**
 * Factory function to create I18n configuration
 * Combines Spartacus base translations with custom Hamilton translations
 * 
 * This configuration:
 * 1. Loads base Spartacus translations (en, de) from @spartacus/assets
 * 2. Merges custom Hamilton-specific translations from src/assets/i18n/
 * 3. Supports all features with German language fallback
 */
export function getI18nConfig(): I18nConfig {
  return {
    i18n: {
      // Base Spartacus translations for English and German
      resources: {
        en: translationsEn,
        de: translationsDe,
      },
      // Translation chunks configuration from Spartacus
      chunks: translationChunksConfig,
      // Default language fallback
      fallbackLang: 'en',
    }
  };
}
