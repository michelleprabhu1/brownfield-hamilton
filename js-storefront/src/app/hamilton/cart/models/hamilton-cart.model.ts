/**
 * Hamilton Cart EPIC (US_123 - US_129) custom OrderEntry model extensions.
 *
 * Mirrors the module-augmentation pattern established in
 * `hamilton/pdp/models/hamilton-product.model.ts`: the SAP Commerce (hybris)
 * backend returns these fields on the Cart/Order OCC REST resource
 * (CartData/OrderData -> OrderEntryWsDTO / OrderEntryData) at BASIC/DEFAULT/FULL
 * field levels (see hamiltonfacades-beans.xml's OrderEntryData extension +
 * the populators referenced per-field below). This file declares TS typings
 * only - no runtime behavior - relying on Spartacus's OCC entry normalizer
 * doing a pass-through of unknown JSON fields onto the runtime `OrderEntry`
 * object, same assumption already flagged (and still unverified in this
 * sandbox) on the PDP `Product` augmentation.
 *
 * NEEDS VERIFICATION: this augments `OrderEntry` on `@spartacus/cart/base/root`,
 * which is where the `221121.13.1` release line is believed to define
 * `OrderEntry` (moved out of `@spartacus/core` in more recent Spartacus major
 * versions). node_modules is not available in this sandbox (git-ignored) to
 * confirm the exact module specifier - if the installed version still exports
 * `OrderEntry` from `@spartacus/core` instead, this augmentation target must be
 * changed to match or TypeScript will silently create a second, disconnected
 * `OrderEntry` shape instead of augmenting the real one.
 *
 * RE-SCOPED (previously REVERTED): `listPrice`/`contractPrice`/`contractPricingApplied`/
 * `availableQuantity`/`warehouseIsoCode` (US_129 - contract-vs-list pricing and
 * availability) were originally sourced from the mock ERP Price/Inventory
 * integration (`hamiltonerpintegration` extension, since removed), then dropped
 * from this interface entirely. Per subsequent explicit direction ("list and
 * contract price concept will be OOTB. Inventory will be taken from OOTB
 * stocklevel."), they are restored here, now backed by
 * `CartEntryContractPricingPopulator` (native europe1 PriceRow/UserPriceGroup
 * pricing) and `CartEntryAvailabilityPopulator` (native StockLevel/warehousing
 * extension) - no ERP dependency either way. See
 * hamilton/cart/OOTB-COVERAGE-NOTES.md's US_129 section and
 * hamilton/checkout/OOTB-COVERAGE-NOTES.md's US_138 section for the full
 * before/after history, and each populator's own class Javadoc for the exact
 * OOTB mechanism and its NEEDS VERIFICATION / NEEDS PO CONFIRMATION notes.
 */

declare module '@spartacus/cart/base/root' {
  interface OrderEntry {
    /** US_123 - buyer-facing part number; backend reuses Product.code (NEEDS PO CONFIRMATION - see CartEntryPartNumberPopulator Javadoc). */
    partNumber?: string;

    /** US_129 - OOTB (europe1) group-agnostic standard price; see CartEntryContractPricingPopulator. */
    listPrice?: number;

    /** US_129 - OOTB (europe1) UserPriceGroup-scoped price for the ordering buyer, if any; see CartEntryContractPricingPopulator. */
    contractPrice?: number;

    /** US_129 - true when a contract (UserPriceGroup) price applies and differs from listPrice. */
    contractPricingApplied?: boolean;

    /** US_129 - OOTB StockLevel-derived available quantity across the order's BaseStore warehouses; see CartEntryAvailabilityPopulator. */
    availableQuantity?: number;

    /**
     * US_129 - fulfilling warehouse's own code (NEEDS PO CONFIRMATION: field name suggests an ISO
     * country/region code, but OOTB Warehouse has no such attribute - see
     * CartEntryAvailabilityPopulator's class Javadoc).
     */
    warehouseIsoCode?: string;
  }
}

export {};
