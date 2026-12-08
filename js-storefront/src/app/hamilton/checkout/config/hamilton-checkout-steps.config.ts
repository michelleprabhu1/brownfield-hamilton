import { CheckoutConfig, CheckoutStepType } from '@spartacus/checkout/base/root';

/**
 * Checkout EPIC (US_130 / US_136).
 *
 * US_130 - "As a buyer going through checkout, I want a progress indicator showing my position
 * across Addresses, Shipping, and Review & Pay..." - exactly three steps.
 *
 * US_136 - "As a buyer, I want to place my order using a purchase order / invoice-based
 * method..." - no online payment-capture flow is in scope at all, so this deliberately OMITS
 * the OOTB PAYMENT_TYPE and PAYMENT_DETAILS steps from the buyer-facing progress/step flow
 * entirely (the buyer is never shown a payment-method choice or a card form). The B2B "ACCOUNT"
 * (invoice/PO) payment type required by the platform's checkout guards is instead set
 * programmatically - see HamiltonAccountPaymentTypeService.
 *
 * No new Angular component was written for the progress indicator itself: the OOTB
 * CheckoutProgressComponent (shipped as part of CheckoutRootModule/@spartacus/checkout/base,
 * already registered via checkout-feature.module.ts) renders directly off this steps array -
 * redefining the array is sufficient. See ../OOTB-COVERAGE-NOTES.md.
 *
 * VERIFIED against the real @spartacus/checkout/base/assets translations
 * (node_modules/@spartacus/checkout/fesm2022/spartacus-checkout-base-assets.mjs): the
 * `checkoutProgress` i18n namespace only ships `label`, `deliveryAddress`, `deliveryMode`,
 * `paymentDetails`, and `reviewOrder` keys (e.g. en: "Shipping Address" / de: "Lieferadresse").
 * There is no `methodOfDelivery` key in any locale, so that key was rendering as the raw,
 * untranslated `[checkout:checkoutProgress.methodOfDelivery]` string on the delivery-address
 * step. Fixed by pointing the deliveryAddress step at the real `checkoutProgress.deliveryAddress`
 * key. The other two keys (`checkoutProgress.deliveryMode` / `checkoutProgress.reviewOrder`) were
 * confirmed correct against the same source and are unchanged.
 */
export const hamiltonCheckoutStepsConfig: CheckoutConfig = {
  checkout: {
    steps: [
      {
        id: 'deliveryAddress',
        name: 'checkoutProgress.deliveryAddress',
        routeName: 'checkoutDeliveryAddress',
        type: [CheckoutStepType.DELIVERY_ADDRESS],
      },
      {
        id: 'deliveryMode',
        name: 'checkoutProgress.deliveryMode',
        routeName: 'checkoutDeliveryMode',
        type: [CheckoutStepType.DELIVERY_MODE],
      },
      {
        id: 'reviewOrder',
        name: 'checkoutProgress.reviewOrder',
        routeName: 'checkoutReviewOrder',
        type: [CheckoutStepType.REVIEW_ORDER],
      },
    ],
  },
};
