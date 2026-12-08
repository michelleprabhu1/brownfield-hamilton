import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HamiltonCheckoutApiService } from '../../services/hamilton-checkout-api.service';

/**
 * Checkout EPIC (US_132) - "As a buyer, I want a 'Use same address for billing' option...".
 *
 * Placed on the Addresses step (the first of Hamilton's 3 checkout steps - see
 * hamilton-checkout-steps.config.ts), directly below the OOTB shipping-address form/selection
 * (US_131), since the buyer needs a shipping address chosen/entered before "same as shipping"
 * has anything to copy.
 *
 * RE-VERIFICATION-PASS FIX: this component itself is still plain/non-CMS, but it is no longer
 * placed by hand - it's composed into `HamiltonDeliveryAddressComponent`
 * (`../delivery-address/hamilton-delivery-address.component.ts`), which is what's actually
 * re-mapped onto the OOTB `CheckoutShippingAddress` CMS component type (see
 * `HamiltonCheckoutFeatureModule`). Previously this component was declared in the feature module
 * but never placed anywhere at all - confirmed dead code before this fix.
 *
 * Checking the box calls `HamiltonCheckoutApiService.useShippingAddressForBilling`, which
 * PATCHes the cart's current delivery address onto `CartModel.paymentAddress` server-side (see
 * `HamiltonoccController.useShippingAddressForBilling` / US_132's backend implementation) -
 * there is deliberately no separate client-side billing-address form to keep in sync, since
 * US_136 rules out any online-payment-capture flow (no card/PaymentInfo object, so no
 * traditional "billing address for the card" form exists to populate in the first place).
 *
 * Unchecking does not currently clear `paymentAddress` server-side (no "clear billing address"
 * endpoint exists) - NEEDS PO CONFIRMATION: confirm whether a buyer should be able to revert
 * this choice once checked, and if so, what the billing address should fall back to.
 */
@Component({
  selector: 'hamilton-billing-same-as-shipping',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="hamilton-billing-same-as-shipping">
      <label class="hamilton-billing-same-as-shipping__checkbox-label">
        <input
          type="checkbox"
          name="billingSameAsShipping"
          [(ngModel)]="sameAsShipping"
          (ngModelChange)="onChange($event)"
        />
        <!-- TODO i18n -->
        Use the same address for billing
      </label>
    </div>
  `,
})
export class HamiltonBillingSameAsShippingComponent {
  sameAsShipping = false;

  constructor(protected hamiltonCheckoutApiService: HamiltonCheckoutApiService) {}

  onChange(checked: boolean): void {
    if (!checked) {
      return;
    }
    this.hamiltonCheckoutApiService.useShippingAddressForBilling().subscribe();
  }
}
