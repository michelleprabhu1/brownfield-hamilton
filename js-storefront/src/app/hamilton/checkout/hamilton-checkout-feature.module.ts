import { NgModule } from '@angular/core';
import { CheckoutAuthGuard, CartNotEmptyGuard } from '@spartacus/checkout/base/components';
import { CmsConfig, provideConfig } from '@spartacus/core';
import { HamiltonAdditionalConfirmationEmailsComponent } from './components/additional-confirmation-emails/hamilton-additional-confirmation-emails.component';
import { HamiltonBillingSameAsShippingComponent } from './components/billing-same-as-shipping/hamilton-billing-same-as-shipping.component';
import { HamiltonDeliveryAddressComponent } from './components/delivery-address/hamilton-delivery-address.component';
import { HamiltonReviewSubmitComponent } from './components/review-submit/hamilton-review-submit.component';

/**
 * Hamilton Checkout EPIC (US_130 - US_138) feature module.
 *
 * Mirrors `HamiltonCartFeatureModule`'s structure: registers the plain, non-CMS,
 * directly-composed components this EPIC introduces (`HamiltonBillingSameAsShippingComponent`
 * for US_132, `HamiltonAdditionalConfirmationEmailsComponent` for US_135), each meant to be
 * placed directly into the relevant OOTB checkout step template - see each component's own
 * class-level comment for exactly where and why.
 *
 * RE-VERIFICATION-PASS FIX (US_135): `HamiltonAdditionalConfirmationEmailsComponent` was
 * declared above but never actually placed into any template or CMS slot - confirmed dead code
 * by a repo-wide search for its selector. Fixed by introducing `HamiltonReviewSubmitComponent`
 * (a thin wrapper composing the OOTB `cx-review-submit` together with the extra-recipients
 * field - see that component's own class comment) and re-mapping the `CheckoutReviewOrder` CMS
 * component type onto it below, the same "re-map over an OOTB CMS type" pattern already used by
 * `HamiltonAddToFavoritesComponent` (`hamilton/pdp/hamilton-pdp-feature.module.ts`).
 *
 * RE-VERIFICATION-PASS FIX (US_132): `HamiltonBillingSameAsShippingComponent` had the identical
 * problem - declared here but never actually placed in any template, despite its own class
 * comment already saying where it belonged. Fixed the same way, via `HamiltonDeliveryAddressComponent`
 * (composing the OOTB `cx-delivery-address` together with the checkbox) re-mapped onto the
 * `CheckoutShippingAddress` CMS component type below - see that component's own class comment
 * for the CMS-key naming note (Spartacus kept the legacy "shipping" key even though the
 * Angular class/selector itself uses "delivery" terminology).
 *
 * The remaining Checkout EPIC frontend pieces are NOT registered here:
 * - US_130 / US_136 (3-step progress, no payment step, B2B ACCOUNT payment type) are covered by
 *   `hamilton-checkout-steps.config.ts` / `hamilton-checkout-occ-config.ts` /
 *   `HamiltonAccountPaymentTypeService`, wired directly into `CheckoutFeatureModule`
 *   (`spartacus/features/checkout/checkout-feature.module.ts`) rather than here, since they are
 *   config/DI-provider changes rather than components to place in a template.
 * - US_137 (order confirmation), US_138 (contract vs list pricing/availability) are covered by
 *   existing OOTB Spartacus behavior with no new component needed - see OOTB-COVERAGE-NOTES.md.
 */
@NgModule({
  declarations: [],
  imports: [
    HamiltonAdditionalConfirmationEmailsComponent,
    HamiltonBillingSameAsShippingComponent,
    HamiltonDeliveryAddressComponent,
    HamiltonReviewSubmitComponent,
  ],
  providers: [
    provideConfig(<CmsConfig>{
      cmsComponents: {
        CheckoutReviewOrder: {
          component: HamiltonReviewSubmitComponent,
          guards: [CheckoutAuthGuard, CartNotEmptyGuard],
        },
        CheckoutShippingAddress: {
          component: HamiltonDeliveryAddressComponent,
          guards: [CheckoutAuthGuard, CartNotEmptyGuard],
        },
      },
    }),
  ],
})
export class HamiltonCheckoutFeatureModule {}
