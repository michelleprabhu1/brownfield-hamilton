import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CheckoutReviewSubmitComponent } from '@spartacus/checkout/base/components';
import { HamiltonAdditionalConfirmationEmailsComponent } from '../additional-confirmation-emails/hamilton-additional-confirmation-emails.component';

/**
 * Checkout EPIC (US_134 / US_135) - re-verification-pass fix.
 *
 * Previously, `HamiltonAdditionalConfirmationEmailsComponent` (US_135) was declared in
 * `HamiltonCheckoutFeatureModule` but never actually placed anywhere - its own class comment
 * said it was "designed to be placed directly in the Review & Pay step's template", but no
 * such placement was ever done, so it was dead code (confirmed by a repo-wide search for its
 * selector finding zero usages). Found during a Checkout EPIC re-verification pass.
 *
 * This wrapper composes the OOTB review screen (`cx-review-submit`, US_134) together with
 * Hamilton's extra-recipients field (US_135), then is re-mapped onto the `CheckoutReviewOrder`
 * CMS component type in `HamiltonCheckoutFeatureModule` (see that module's own comment) -
 * mirroring the same "new component re-mapped over an OOTB CMS type" pattern already used by
 * `HamiltonAddToFavoritesComponent` (`hamilton/pdp/hamilton-pdp-feature.module.ts`), rather than
 * forking the whole OOTB `CheckoutModule`/`ReviewSubmitModule` just to inject one extra field.
 *
 * NEEDS VERIFICATION (no `node_modules` available in this sandbox to confirm against the real
 * installed `@spartacus/checkout` ~221121.13.1 package - see `checkout-feature.module.ts`'s own
 * NEEDS VERIFICATION notes on the same package family):
 * - That `CheckoutReviewSubmitComponent` is genuinely `standalone: true` and importable directly
 *   here (rather than only declared inside a non-standalone `ReviewSubmitModule`).
 * - That Hamilton's routed `reviewOrder` checkout step (`hamilton-checkout-steps.config.ts`)
 *   actually resolves its content via the `CheckoutReviewOrder` CMS component-type lookup this
 *   re-map relies on, rather than a route pointing directly at the OOTB `CheckoutReviewSubmitComponent`
 *   class in a way that bypasses CMS resolution entirely. If the latter, this re-map would be
 *   inert and a routing-level override (or an outlet-ref based composition) would be needed
 *   instead - re-confirm once buildable against real node_modules.
 */
@Component({
  selector: 'hamilton-review-submit',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CheckoutReviewSubmitComponent, HamiltonAdditionalConfirmationEmailsComponent],
  template: `
    <cx-review-submit></cx-review-submit>
    <hamilton-additional-confirmation-emails></hamilton-additional-confirmation-emails>
  `,
})
export class HamiltonReviewSubmitComponent {}
