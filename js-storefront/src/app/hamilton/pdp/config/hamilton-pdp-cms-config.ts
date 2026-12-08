import { CmsConfig } from '@spartacus/core';
import { HamiltonProductClassificationComponent } from '../components/product-classification/hamilton-product-classification.component';
import { HamiltonSummaryComponent } from '../components/summary/hamilton-summary.component';

/**
 * Maps this app's two new, purpose-built PDP componentTypes to their Angular components.
 *
 * `ProductSummarySlot` -> `HamiltonSummaryComponent`, placed into the OOTB `Summary` content slot
 * on `ProductDetailsPageTemplate` (see that component's own class comment for the full layout
 * rationale and its content-modeling caveat).
 *
 * `ProductClassificationSlot` -> `HamiltonProductClassificationComponent`, placed into a new
 * `ProductClassification` content slot positioned right after `UpSelling`
 * (`../config/hamilton-pdp-layout-config.ts`).
 *
 * Neither `ProductSummarySlot` nor `ProductClassificationSlot` is a real, backend-provided
 * componentType code in this repo (no `hamiltoncore-items.xml`/`cms-content.impex` equivalent for
 * either exists here, matching the same backend/CCv2-repo gap already documented for
 * `HamiltonAddToFavoritesComponent`) - both names are assumed to match what the backend/CMS team
 * will create; flag it if they use different codes. Registering the Angular side here is
 * necessary but not sufficient for either component to actually render: a CMS content slot
 * assignment on `ProductDetailsPageTemplate` (for `ProductSummarySlot`, into the existing
 * `Summary` slot; for `ProductClassificationSlot`, into a new `ProductClassification` slot) still
 * has to exist backend-side.
 */
export const hamiltonPdpCmsConfig: CmsConfig = {
  cmsComponents: {
    ProductSummaryComponent: {
      component: HamiltonSummaryComponent,
    },
    ProductIntroComponent: {
      component: null,
    },
    ProductImagesComponent: {
      component: null,
    },
    ProductAddToCartComponent: {
      component: null,
    },
    ProductVariantSelectorComponent: {
      component: null,
    },
    ProductReferencesComponent: {
      component: HamiltonProductClassificationComponent,
    },
  },
};
