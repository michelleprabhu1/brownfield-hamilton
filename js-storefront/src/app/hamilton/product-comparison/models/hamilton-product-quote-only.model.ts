/**
 * Product Comparison EPIC (US_118/US_120) - TypeScript module augmentation for Spartacus's own
 * `Product` interface (`@spartacus/core`), mirroring the exact pattern/precedent already used by
 * `hamilton-checkout-occ-config.ts`'s `OccEndpoints` augmentation (see that file's class comment
 * for the full Spartacus type-augmentation doc link and rationale) - `Product` is a
 * Spartacus-owned interface, so referencing custom/OOTB-but-untyped fields on it anywhere in the
 * storefront (see `hamilton-compare-page.component.ts`) requires this declaration first, and
 * augmented properties must stay optional to match Spartacus's documented pattern.
 *
 * - `quoteOnly` is populated backend-side by `ProductQuoteOnlyPopulator` (hamiltonfacades) onto
 *   `ProductData.quoteOnly`, which OCC serializes straight through onto the JSON payload
 *   `ProductService.get()` ultimately returns as a `Product` - no separate OCC
 *   converter/normalizer is needed on the storefront side for a plain boolean passthrough field.
 * - `manufacturerAID` (US_118's "part number" column) is a genuine OOTB `ProductData` field in
 *   real SAP Commerce accelerators (populated via the platform's own manufacturer-AID
 *   translator/populator, not a Hamilton addition), but this installed `@spartacus/core` version's
 *   typed `Product` interface does not declare it (verified against
 *   `node_modules/@spartacus/core/types/spartacus-core.d.ts` - no match) - augmented here purely
 *   to give the storefront a type for a field the OCC payload already carries.
 * - `configurable` IS declared as a genuine `Product` augmentation by `@spartacus/product-configurator`
 *   itself (`declare module '@spartacus/core' { interface Product { configurable?: boolean; ... } }`
 *   in that package's own .d.ts), but that only takes effect for a given compile unit once some file
 *   in its transitive import graph pulls in that package's root/common entry point - confirmed NOT
 *   the case here (`tsc --noEmit` fails with TS2339 on `product.configurable` in
 *   hamilton-compare-page.component.ts without this line, even though `@spartacus/product-configurator`
 *   is a real installed dependency used elsewhere in this repo). Re-declared here rather than adding
 *   an unrelated import purely to pull in a third-party ambient type.
 */
export {};

// Build-fix (discovered when re-diagnosing the "@spartacus/core has no exported member ..." build
// errors reported for spartacus-features.module.ts/spartacus-configuration.module.ts and others):
// this file previously had NO top-level import/export statement, which makes TypeScript treat it
// as a global script rather than a module. A `declare module 'x' {...}` written inside a script
// file creates a brand-new, standalone ambient module declaration for 'x' instead of augmenting
// the real one - it was replacing the real @spartacus/core types for the WHOLE program (verified
// by reproducing this exact failure in an isolated tsc sandbox: adding this file, unmodified,
// alongside a plain `import { OccConfig, BaseSiteService, WindowRef } from '@spartacus/core'`
// probe file made all three imports fail with TS2305, even though those symbols are genuinely
// exported from node_modules/@spartacus/core/types/spartacus-core.d.ts). The `export {};` above is
// the minimal change that makes this file a real module, so the `declare module` block below
// becomes proper module augmentation (merges with the real @spartacus/core types) instead of a
// silent global shadow - matching the working pattern already used in
// hamilton-checkout-occ-config.ts, which augments `OccEndpoints` from a file that has its own
// top-level `import`/`export` for an unrelated reason and therefore never hit this bug.
declare module '@spartacus/core' {
  interface Product {
    quoteOnly?: boolean;
    manufacturerAID?: string;
    configurable?: boolean;
  }
}
