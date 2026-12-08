import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CheckoutDeliveryAddressComponent } from '@spartacus/checkout/base/components';
import { HamiltonBillingSameAsShippingComponent } from '../billing-same-as-shipping/hamilton-billing-same-as-shipping.component';

/**
 * Checkout EPIC (US_131 / US_132) - re-verification-pass fix.
 *
 * Mirrors `HamiltonReviewSubmitComponent` (US_134 / US_135)'s exact pattern - see that
 * component's own class comment for the full rationale. `HamiltonBillingSameAsShippingComponent`
 * (US_132) was declared in `HamiltonCheckoutFeatureModule` but never actually placed anywhere,
 * confirmed dead code by a repo-wide search for its selector - despite its own class comment
 * already saying it was "designed to be placed... directly below the OOTB shipping-address
 * form/selection".
 *
 * This wrapper composes the OOTB delivery-address step (`cx-delivery-address`, US_131) together
 * with Hamilton's "use same address for billing" checkbox (US_132), then is re-mapped onto the
 * `CheckoutShippingAddress` CMS component type in `HamiltonCheckoutFeatureModule` - the CMS
 * component-type key Spartacus kept under its legacy "shipping" naming even though the Angular
 * class/selector itself uses "delivery" terminology (the same key/class-name divergence already
 * relied on for `CheckoutReviewOrder` -> `CheckoutReviewSubmitComponent`).
 *
 * NEEDS VERIFICATION (no `node_modules` available in this sandbox - see
 * `checkout-feature.module.ts` / `hamilton-review-submit.component.ts`'s own notes on the same
 * package family):
 * - That `CheckoutDeliveryAddressComponent` is genuinely `standalone: true` and importable
 *   directly here.
 * - That `CheckoutShippingAddress` is the exact CMS component-type key this step resolves
 *   against at runtime (recalled from Spartacus ~2211 LTS naming convention, not confirmed
 *   against the real installed package) - and, as with the review-step remap, that Hamilton's
 *   routed `deliveryAddress` step actually resolves its content via CMS component-type lookup
 *   at all rather than a route pointing directly at the OOTB component class.
 */
@Component({
  selector: 'hamilton-delivery-address',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CheckoutDeliveryAddressComponent, HamiltonBillingSameAsShippingComponent],
  template: `
    <cx-delivery-address></cx-delivery-address>
    <hamilton-billing-same-as-shipping></hamilton-billing-same-as-shipping>
  `,
})
export class HamiltonDeliveryAddressComponent {}
