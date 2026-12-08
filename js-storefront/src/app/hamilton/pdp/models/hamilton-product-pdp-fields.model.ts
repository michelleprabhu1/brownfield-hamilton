/**
 * PDP EPIC (US_064 - Lead Times indicator) - TypeScript module augmentation for Spartacus's own
 * `Product` interface (`@spartacus/core`), following the exact precedent/pattern already used by
 * `hamilton-product-quote-only.model.ts` (Product Comparison EPIC) and
 * `hamilton-checkout-occ-config.ts` (`OccEndpoints` augmentation) - see those files for the full
 * Spartacus type-augmentation rationale (https://sap.github.io/spartacus-docs/type-augmentation/).
 *
 * `leadTime` is populated backend-side by `ProductLeadTimePopulator` (hamiltonfacades) onto
 * `ProductData.leadTime` and exposed over OCC via `hamiltonocc`'s `ProductWsDTO` extension
 * (`hamiltonocc-beans.xml`). It is deliberately left `null`/absent by the populator when
 * unconfigured on a given product (graceful degradation - no fallback text), so this field must
 * stay optional here to match. Requesting it from OCC on the PDP page additionally requires the
 * `product.details` field-list override in `../config/hamilton-pdp-occ-config.ts` - Spartacus's
 * default `details` field list (`defaultOccProductConfig` in `@spartacus/core`) does not include
 * this custom field, so the TS type alone is not sufficient for the value to actually arrive.
 */
export {};

declare module '@spartacus/core' {
  interface Product {
    leadTime?: string;
  }
}
