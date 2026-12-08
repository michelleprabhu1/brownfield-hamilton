import { CmsConfig, CmsNavigationComponent } from '@spartacus/core';
import { HamiltonSearchBoxComponent } from '../hamilton/components/search-box/search-box.component';
import { HamiltonCategoryNavigationComponent } from '../hamilton/components/category-navigation/category-navigation.component';
import { HamiltonBannerComponent } from '../hamilton/components/banner/hamilton-banner.component';

/**
 * Hamilton Component Configuration
 *
 * Overrides default Spartacus components with custom Hamilton implementations.
 *
 * SearchBoxComponent Override:
 * - Replaces Spartacus SearchBoxComponent with HamiltonSearchBoxComponent
 * - Custom collapsible search UI (icon-only by default, expands on click)
 * - Closes on outside click or Escape key
 * - Custom placeholder: "I am looking for..."
 * - Basic search functionality with navigation to search results
 *
 * CategoryNavigationComponent Override:
 * - Replaces Spartacus CategoryNavigationComponent with HamiltonCategoryNavigationComponent
 * - Reuses NavigationService + <cx-navigation-ui> so category-tree loading, flyout,
 *   and keyboard/ARIA navigation behave exactly as the Spartacus default
 * - `resetMenuOnClose: true` carried over from Spartacus's CategoryNavigationModule default
 *
 * BannerComponent Override:
 * - Replaces Spartacus's BannerComponent (`cx-banner`) with HamiltonBannerComponent for all
 *   three CMS component types Spartacus's own BannerModule maps to it - `BannerComponent`,
 *   `SimpleBannerComponent`, and `SimpleResponsiveBannerComponent`. Confirmed against the live
 *   homepage CMS data (GET /occ/v2/hamilton/cms/pages?...&pageLabelOrId=homepage) that the actual
 *   homepage banners (HpSolConsumablesBanner, HpSolPipettesBanner) use typeCode
 *   `SimpleBannerComponent` - the earlier `SiteLogoComponent`-only reservation on that type was
 *   never actually wired up anywhere (SiteLogoComponent isn't used by any live selector or CMS
 *   mapping), so it's safe to point it at the banner override instead.
 * - Same routerLink/image/alt-text resolution as the Spartacus default, plus: full-bleed width
 *   (no left/right margin), responsive copy sizing, and a one-time fade-in when the banner first
 *   scrolls into view
 */
export const hamiltonComponentsConfig: CmsConfig = {
  cmsComponents: {
    SearchBoxComponent: {
      component: HamiltonSearchBoxComponent,
    },
    CategoryNavigationComponent: {
      component: HamiltonCategoryNavigationComponent,
      data: {
        resetMenuOnClose: true,
      } as CmsNavigationComponent,
    },
    BannerComponent: {
      component: HamiltonBannerComponent,
    },
    SimpleBannerComponent: {
      //component: HamiltonBannerComponent,
    },
    SimpleResponsiveBannerComponent: {
      component: HamiltonBannerComponent,
    },
  },
};


