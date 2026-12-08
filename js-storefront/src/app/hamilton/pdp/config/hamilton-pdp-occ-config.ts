import { OccConfig } from '@spartacus/core';

/**
 * PDP EPIC (US_064 - Lead Times indicator) - OCC `fields=` override for the `details` product
 * scope, which is `CurrentProductService`'s `DEFAULT_PRODUCT_SCOPE` (and therefore what a PDP
 * page fetches by default via `ProductService.get()`).
 *
 * Spartacus's own `defaultOccProductConfig` (`@spartacus/core`) declares `product.details` as an
 * explicit, enumerated `fields=...` list rather than `FULL` - a custom passthrough field like
 * `leadTime` (see `../models/hamilton-product-pdp-fields.model.ts`) is only ever returned by OCC
 * if it is named in that list, regardless of the field being present on the backend
 * `ProductWsDTO`/typed on the frontend `Product` interface. Config values here are plain strings,
 * not merged/concatenated with Spartacus's default per-key, so this must repeat that default
 * field list verbatim (copied from `defaultOccProductConfig.backend.occ.endpoints.product.details`)
 * plus the new field - NOT just `fields=leadTime`, which would silently drop every other `details`
 * field the rest of the PDP already relies on. Re-check this copy if the installed
 * `@spartacus/core` version's default `details` field list ever changes.
 */
export const hamiltonPdpOccConfig: OccConfig = {
  backend: {
    occ: {
      endpoints: {
        product: {
          details:
            'products/${productCode}?fields=FULL,averageRating,stock(DEFAULT),description,availableForPickup,code,url,price(DEFAULT),numberOfReviews,manufacturer,categories(FULL),priceRange,multidimensional,tags,images(FULL),leadTime',
        },
      },
    },
  },
};
