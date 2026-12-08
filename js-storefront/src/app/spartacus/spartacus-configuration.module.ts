import { NgModule } from '@angular/core';
import { translationChunksConfig, translationsDe, translationsEn } from "@spartacus/assets";
import { AuthConfig, AuthConfigService, CrossSiteRequestForgeryService, FeaturesConfig, I18nConfig, OccConfig, OccEndpointsService, provideConfig, provideConfigFactory, SiteContextConfig, WindowRef } from "@spartacus/core";
import { defaultCmsContentProviders, layoutConfigFactory, mediaConfig } from "@spartacus/storefront";
import { environment } from '../../environments/environment';
import { SiteAwareConfigService } from '../config/site-aware-config.service';
import { DynamicAuthConfigService } from '../config/dynamic-auth-config.service';
import { SiteAwareOccEndpointsService } from '../config/site-aware-occ-endpoints.service';
import { SiteAwareCsrfService } from '../config/site-aware-csrf.service';
import { DYNAMIC_SITE_DETECTOR_PROVIDER } from '../config/dynamic-site-detector.provider';
import { getImmediateSiteContextConfig } from '../config/immediate-site-context-config';
import { getI18nConfig } from '../config/i18n-config.factory';
import { hamiltonLayoutConfig } from '../config/hamilton-layout.config';
import { hamiltonComponentsConfig } from '../config/hamilton-components.config';
import { HamiltonSearchBoxComponent } from '../hamilton/components/search-box/search-box.component';
import { SiteLogoComponent } from '../hamilton/components/site-logo/site-logo.component';
import { HamiltonCategoryNavigationComponent } from '../hamilton/components/category-navigation/category-navigation.component';

@NgModule({
  declarations: [],
  imports: [HamiltonSearchBoxComponent, SiteLogoComponent, HamiltonCategoryNavigationComponent],
  providers: [
    provideConfigFactory(layoutConfigFactory),
    // Hamilton component overrides - MUST come before layout config
    provideConfig(hamiltonComponentsConfig),
    // Hamilton header layout configuration - only show required slots
    provideConfig(hamiltonLayoutConfig),
    ...defaultCmsContentProviders,
    // NOTE: defaultB2bOccConfig is intentionally NOT provided globally here — it forces
    // B2B (orgUsers/*) endpoints on every site for the whole app session, which breaks
    // B2C sites and anonymous calls made before the real active site is known. B2B
    // endpoints are applied per-request instead, by SiteAwareOccEndpointsService below,
    // gated on the site actually being visited at call time.

    // Dynamic site detector - watches URL changes and updates baseSite/language/currency
    DYNAMIC_SITE_DETECTOR_PROVIDER,
    
    // OCC backend configuration - MUST come before mediaConfig
    provideConfig(<OccConfig>{
      backend: {
        occ: {
          baseUrl: environment.BASEURL,
          prefix: environment.PREFIX,
        },
      },
    }),
    
    // Media configuration - uses baseUrl from OCC config above
    provideConfig(mediaConfig),
    
    // Immediate site context configuration - runs SYNCHRONOUSLY based on URL
    // This ensures BaseSiteService has an initial value immediately
    // DYNAMIC_SITE_DETECTOR will update this when URL changes
    provideConfigFactory(getImmediateSiteContextConfig, [WindowRef], true),
    
    // I18n configuration (fallbackLang provided dynamically by CONFIG_INITIALIZER)
    // Supports both English (en) and German (de) languages with fallback mechanism.
    // - Base Spartacus translations: common.json, user.json, etc.
    // - Custom Hamilton translations: loaded from src/assets/i18n/{language}/*.json
    // - German (de) as default language for Hamilton site
    // - English (en) as fallback for missing translations
    provideConfig(getI18nConfig()),
    
    // Features configuration
    provideConfig(<FeaturesConfig>{
      features: {
        level: '221121.13'
      }
    }),
    
    // Auth configuration (base config - DynamicAuthConfigService provides per-site OAuth clients)
    provideConfig(<AuthConfig>{
      authentication: {
        client_id: environment.oauth.client_id,
        OAuthLibConfig: {
          responseType: 'code',
          scope: 'basic',
          redirectUri: '/', // Relative path - DynamicAuthConfigService appends /baseSite dynamically
        },
      },
    }),
    
    // Dynamic site-aware services
    SiteAwareConfigService,

    // Replace default AuthConfigService with dynamic implementation for per-site OAuth clients
    { provide: AuthConfigService, useClass: DynamicAuthConfigService },

    // Per-request B2B endpoint resolution (see note above) instead of a global defaultB2bOccConfig
    { provide: OccEndpointsService, useExisting: SiteAwareOccEndpointsService },

    // Defers the CSRF URL to subscribe-time so /csrf uses the per-site client_id — Spartacus's
    // core AuthService caches csrfToken$ from app-startup, before the active site is known.
    { provide: CrossSiteRequestForgeryService, useExisting: SiteAwareCsrfService },
  ],
})
export class SpartacusConfigurationModule { }
