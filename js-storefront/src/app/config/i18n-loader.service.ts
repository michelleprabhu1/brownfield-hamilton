import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

/**
 * Service to load translation JSON files dynamically
 * Supports both combined files (en.json, de.json) and individual feature files
 */
@Injectable({
  providedIn: 'root'
})
export class I18nLoaderService {
  private translationCache: Map<string, any> = new Map();
  private baseUrl = '/assets/i18n';

  constructor(private http: HttpClient) {}

  /**
   * Load combined translation file for a language
   * @param language Language code (e.g., 'en', 'de')
   * @returns Observable of translation object
   */
  loadLanguage(language: string): Observable<any> {
    const cacheKey = `${language}.json`;
    
    if (this.translationCache.has(cacheKey)) {
      return of(this.translationCache.get(cacheKey));
    }

    return this.http.get(`${this.baseUrl}/${language}.json`).pipe(
      map(translations => {
        this.translationCache.set(cacheKey, translations);
        return translations;
      }),
      catchError(error => {
        console.error(`Failed to load translations for language: ${language}`, error);
        return of({});
      })
    );
  }

  /**
   * Load specific feature translations
   * @param language Language code
   * @param featureName Feature name (e.g., 'hamilton-custom', 'hamilton-features')
   * @returns Observable of feature translations
   */
  loadFeatureTranslations(language: string, featureName: string): Observable<any> {
    const cacheKey = `${language}/${featureName}.json`;
    
    if (this.translationCache.has(cacheKey)) {
      return of(this.translationCache.get(cacheKey));
    }

    return this.http.get(`${this.baseUrl}/${language}/${featureName}.json`).pipe(
      map(translations => {
        this.translationCache.set(cacheKey, translations);
        return translations;
      }),
      catchError(error => {
        console.warn(`Failed to load feature translations: ${featureName}`, error);
        return of({});
      })
    );
  }

  /**
   * Load all translations for a language (combined + features)
   * @param language Language code
   * @param features Array of feature names to load
   * @returns Observable of merged translations
   */
  loadCompleteTranslations(language: string, features: string[] = []): Observable<any> {
    const baseTranslations = this.loadLanguage(language);
    
    if (features.length === 0) {
      return baseTranslations;
    }

    return new Observable(observer => {
      baseTranslations.subscribe(base => {
        let merged = { ...base };
        let completed = 0;

        features.forEach(feature => {
          this.loadFeatureTranslations(language, feature).subscribe(
            featureTranslations => {
              merged = { ...merged, ...featureTranslations };
              completed++;
              
              if (completed === features.length) {
                observer.next(merged);
                observer.complete();
              }
            }
          );
        });

        if (features.length === 0) {
          observer.next(merged);
          observer.complete();
        }
      });
    });
  }

  /**
   * Clear translation cache
   */
  clearCache(): void {
    this.translationCache.clear();
  }
}
