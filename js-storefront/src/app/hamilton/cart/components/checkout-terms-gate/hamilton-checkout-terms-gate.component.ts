import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutingService } from '@spartacus/core';

/**
 * US_127 - Proceed to checkout, blocked until the buyer agrees to Terms &
 * Conditions.
 *
 * OOTB Spartacus checkout (`@spartacus/checkout/base`) is believed to already
 * carry a Terms & Conditions checkbox, but - per the well-known OOTB flow -
 * that checkbox lives on the Review Order step and gates the "Place Order"
 * action at the END of checkout, not entry INTO checkout from the cart page.
 * This story's AC is explicit that "Continue to Checkout" itself (the cart
 * page's action) must be blocked until T&Cs are agreed, i.e. one step
 * earlier than the OOTB gate - hence a new Hamilton component rather than
 * relying on the existing OOTB Review Order gate alone.
 *
 * NEEDS VERIFICATION: this could not be checked against real
 * `@spartacus/checkout` node_modules in this sandbox (git-ignored, not
 * available here). If OOTB `CheckoutReviewSubmitComponent`'s T&C gate turns
 * out to be configurable to also block earlier navigation, that OOTB
 * mechanism may be preferable to this new component - re-evaluate once
 * buildable.
 *
 * NEEDS PO CONFIRMATION: confirm the Terms & Conditions content/link target
 * (`termsAndConditionsUrl` below is a placeholder route) and confirm this
 * gate is meant to be a one-time-per-session acceptance (current
 * implementation: unchecked on every page load / new cart view, not
 * persisted) rather than a persisted "accepted once, never ask again" flag.
 *
 * Not a CMS component - designed to be placed directly in the cart page
 * template next to `HamiltonOrderTotalsComponent`, replacing/augmenting the
 * OOTB "Proceed to Checkout" CTA that normally lives in the cart totals /
 * order-summary area.
 */
@Component({
  selector: 'hamilton-checkout-terms-gate',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="hamilton-checkout-terms-gate">
      <label class="hamilton-checkout-terms-gate__checkbox-label">
        <input type="checkbox" [(ngModel)]="termsAccepted" />
        <!-- TODO i18n -->
        I have read and agree to the
        <a [href]="termsAndConditionsUrl" target="_blank" rel="noopener">Terms &amp; Conditions</a>.
      </label>

      <!-- TODO i18n -->
      <button
        type="button"
        class="hamilton-checkout-terms-gate__continue-button"
        [disabled]="!termsAccepted"
        [attr.aria-disabled]="!termsAccepted"
        (click)="onContinueToCheckout()"
      >
        Continue to Checkout
      </button>
    </div>
  `,
})
export class HamiltonCheckoutTermsGateComponent {
  termsAccepted = false;

  // NEEDS PO CONFIRMATION: placeholder route/URL for the Terms & Conditions content page.
  termsAndConditionsUrl = '/terms-and-conditions';

  constructor(protected routingService: RoutingService) {}

  onContinueToCheckout(): void {
    if (!this.termsAccepted) {
      return;
    }
    this.routingService.go({ cxRoute: 'checkout' });
  }
}
