import { LayoutConfig } from '@spartacus/storefront';

/**
 * Positions the new `ProductClassification` content slot (see `./hamilton-pdp-cms-config.ts`'s
 * `ProductClassificationSlot` componentType, mapped to `HamiltonProductClassificationComponent`)
 * right after `UpSelling` in `ProductDetailsPageTemplate`'s slot order.
 *
 * `slots` is a plain string array on `LayoutConfig`, not deep-merged element-by-element with
 * Spartacus's own default array (config merging replaces arrays wholesale, the same reason
 * `hamilton-pdp-occ-config.ts` has to repeat a full OCC `fields=` string rather than appending to
 * it) - so this repeats the OOTB default order verbatim
 * (`layoutConfig.layoutSlots.ProductDetailsPageTemplate` in
 * `node_modules/@spartacus/storefront/fesm2022/spartacus-storefront.mjs`: `['Summary',
 * 'UpSelling', 'CrossSelling', 'Tabs', 'PlaceholderContentSlot']`) with `'ProductClassification'`
 * inserted after `'UpSelling'`, plus the OOTB `pageFold`/`lg.pageFold` values so neither is lost
 * regardless of how deeply this config gets merged with the default.
 *
 * Setting the slot order here is necessary but not sufficient for the new slot to render anything
 * - like `ProductSummarySlot` (see `./hamilton-pdp-cms-config.ts`), `ProductClassification` still
 * needs a backend/CCv2 CMS content slot of that name (with a `ProductClassificationSlot` component
 * instance in it) added to `ProductDetailsPageTemplate`, which is outside this repo.
 */
export const hamiltonPdpLayoutConfig: LayoutConfig = {
  layoutSlots: {
    ProductDetailsPageTemplate: {
      pageFold: 'Summary',
      lg: {
        pageFold: 'UpSelling',
      },
      slots: ['Summary', 'ProductClassification', 'CrossSelling', 'Tabs', 'PlaceholderContentSlot'],
    },
  },
};
