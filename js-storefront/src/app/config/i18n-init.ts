/**
 * Translation Configuration for Hamilton Storefront
 * 
 * This module provides translation setup for the Hamilton Storefront.
 * Translations are loaded through Spartacus I18nConfig in i18n-config.factory.ts
 * 
 * Supported Languages:
 * - en: English (default for most sites)
 * - de: German (default for Hamilton site)
 * 
 * Translation Files:
 * - Located: src/assets/i18n/{language}/*.json
 * - Base translations from @spartacus/assets
 * - Custom translations: hamilton-custom.json, hamilton-features.json
 */

import { Injectable } from '@angular/core';

/**
 * Utility service for translation helpers
 * Note: Dynamic translation loading is handled by Spartacus I18nConfig
 */
@Injectable({
  providedIn: 'root'
})
export class TranslationHelperService {
  constructor() {}

  /**
   * Get language display name
   */
  getLanguageName(code: string): string {
    const languages: Record<string, string> = {
      en: 'English',
      de: 'Deutsch (German)',
      ca: 'Français Canadien',
    };
    return languages[code] || code;
  }

  /**
   * Check if a language is RTL (right-to-left)
   */
  isRTL(language: string): boolean {
    const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
    return rtlLanguages.includes(language);
  }
}

