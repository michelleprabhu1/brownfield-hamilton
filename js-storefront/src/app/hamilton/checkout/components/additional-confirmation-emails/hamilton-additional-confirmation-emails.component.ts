import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HamiltonCheckoutApiService } from '../../services/hamilton-checkout-api.service';

/**
 * Checkout EPIC (US_135) - "As a buyer, I want to add extra email addresses to receive a copy
 * of my order confirmation...". PRL-only story - not called out in the discovery notes, so no
 * particular checkout step placement was specified there either.
 *
 * Placed on the Review & Pay step (the last of Hamilton's 3 checkout steps - see
 * hamilton-checkout-steps.config.ts) since that's the natural point where the buyer is already
 * reviewing order-level details before submitting, and the field only needs to be saved once,
 * right before order placement.
 *
 * RE-VERIFICATION-PASS FIX: this component itself is still plain/non-CMS, but it is no longer
 * placed by hand - it's composed into `HamiltonReviewSubmitComponent`
 * (`../review-submit/hamilton-review-submit.component.ts`), which is what's actually re-mapped
 * onto the OOTB `CheckoutReviewOrder` CMS component type (see
 * `HamiltonCheckoutFeatureModule`). Previously this component was declared in the feature module
 * but never placed anywhere at all - confirmed dead code before this fix.
 *
 * Saves on blur (once the buyer leaves the field) rather than on every keystroke, so a
 * comma-separated list can be typed in full before the PATCH fires. Value is persisted to the
 * cart via `HamiltonCheckoutApiService.setAdditionalConfirmationEmails` (backed by
 * `HamiltonoccController`'s `/hamilton/confirmationemails` endpoint), read back by
 * `HamiltonEmailGenerationService` when the order confirmation email is generated after order
 * placement.
 *
 * NEEDS PO CONFIRMATION: no client-side email-format validation is specified by the story text
 * ("add extra email addresses") - current implementation does no format validation at all and
 * relies on the buyer to enter well-formed, comma-separated addresses. Confirm whether
 * validation/error messaging is required before go-live.
 */
@Component({
  selector: 'hamilton-additional-confirmation-emails',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="hamilton-additional-confirmation-emails">
      <label for="hamilton-additional-confirmation-emails-input">
        <!-- TODO i18n -->
        Send a copy of the order confirmation to additional email addresses (optional)
      </label>
      <input
        id="hamilton-additional-confirmation-emails-input"
        type="text"
        name="additionalConfirmationEmails"
        placeholder="email1@example.com, email2@example.com"
        [(ngModel)]="additionalConfirmationEmails"
        (blur)="onBlur()"
      />
      <!-- TODO i18n -->
      <p class="hamilton-additional-confirmation-emails__hint">
        Separate multiple addresses with commas.
      </p>
    </div>
  `,
})
export class HamiltonAdditionalConfirmationEmailsComponent {
  additionalConfirmationEmails = '';
  protected lastSavedValue = '';

  constructor(protected hamiltonCheckoutApiService: HamiltonCheckoutApiService) {}

  onBlur(): void {
    if (this.additionalConfirmationEmails === this.lastSavedValue) {
      return;
    }
    this.lastSavedValue = this.additionalConfirmationEmails;
    this.hamiltonCheckoutApiService
      .setAdditionalConfirmationEmails(this.additionalConfirmationEmails)
      .subscribe();
  }
}
