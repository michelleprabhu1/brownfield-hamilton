import { NgModule } from '@angular/core';
import { CartItemComponent } from '@spartacus/cart/base/components';

import './models/hamilton-cart.model';

import { HamiltonCartItemComponent } from './components/cart-item/hamilton-cart-item.component';
import { HamiltonCartItemPricingComponent } from './components/cart-item-pricing/hamilton-cart-item-pricing.component';
import { HamiltonOrderTotalsComponent } from './components/order-totals/hamilton-order-totals.component';
import { HamiltonCheckoutTermsGateComponent } from './components/checkout-terms-gate/hamilton-checkout-terms-gate.component';

/**
 * Hamilton Cart EPIC (US_123 - US_129) feature module.
 *
 * Unlike the PDP EPIC's feature module (which registers everything through
 * `provideConfig(<CmsConfig>{ cmsComponents: {...} })`, since every PDP
 * customization was either a brand-new CMS component type or an override of
 * an OOTB CMS-slotted component), the Cart EPIC's core piece
 * (`HamiltonCartItemComponent`) targets `CartItemComponent`, which is
 * believed to NOT be a CMS-slotted component - it is rendered directly,
 * per cart entry, by the OOTB `CartItemListComponent` template rather than
 * resolved through a `ContentSlot`. It is therefore registered here via an
 * Angular DI provider override (`{ provide: CartItemComponent, useClass: ... }`)
 * instead of a `cmsComponents` config entry - see
 * `hamilton-cart-item.component.ts`'s class-level comment for the full
 * reasoning (composition-over-inheritance decision) and the accompanying
 * NEEDS VERIFICATION note, since this could not be confirmed against real
 * `@spartacus/cart` node_modules in this sandbox.
 *
 * `HamiltonOrderTotalsComponent` (US_126) and
 * `HamiltonCheckoutTermsGateComponent` (US_127) are plain composed components
 * (not CMS-registered either) meant to be placed directly in the cart page
 * template's order-summary area, alongside/replacing the OOTB totals +
 * proceed-to-checkout block - see each component's own class-level comment.
 *
 * US_124 (add-to-cart confirmation banner) and US_128 (cart session
 * persistence) are NOT registered here - both are covered by existing OOTB
 * Spartacus behavior with no new component needed. See
 * OOTB-COVERAGE-NOTES.md for details.
 */
@NgModule({
  declarations: [],
  imports: [
    HamiltonCartItemComponent,
    HamiltonCartItemPricingComponent,
    HamiltonOrderTotalsComponent,
    HamiltonCheckoutTermsGateComponent,
  ],
  providers: [
    // US_123 / US_125 / US_129 - full override of the OOTB cart line component.
    // NEEDS VERIFICATION: confirm `CartItemComponent`'s real import path/export
    // (`@spartacus/cart/base/components` assumed here, mirroring the barrel-file
    // convention `@spartacus/cart/base/root` uses for `ActiveCartFacade`/`OrderEntry`)
    // against real node_modules once available.
    { provide: CartItemComponent, useClass: HamiltonCartItemComponent },
  ],
})
export class HamiltonCartFeatureModule {}
