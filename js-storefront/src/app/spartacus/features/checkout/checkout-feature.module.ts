import { NgModule } from '@angular/core';
import {
  checkoutTranslationChunksConfig,
  checkoutTranslationsEn,
} from '@spartacus/checkout/base/assets';
import { CHECKOUT_FEATURE, CheckoutRootModule } from '@spartacus/checkout/base/root';
// Checkout EPIC (US_136) - B2B (PO/invoice, no card) checkout support.
// Build error fix (TS2305 "has no exported member 'CHECKOUT_B2B_FEATURE'"): the named
// constant does not exist at `@spartacus/checkout/b2b/root` in this installed
// `@spartacus/checkout` ~221121.13.1 version (confirmed by the compiler itself - unlike an
// unresolved import path, which raises a different error, TS2305 means the module resolved
// fine but this specific export doesn't exist on it). `CheckoutB2BRootModule` is NOT affected
// by this error and is kept as a named import. Rather than continue guessing at the real
// constant's name without node_modules access to confirm it, the feature-module key below
// uses the raw string literal `'checkoutB2B'` instead (Spartacus feature keys are plain
// strings under the hood - the exported constant is just a typo-safe alias for it). This is a
// config-level key, not a type, so a wrong value here would surface as the B2B checkout
// module failing to lazy-load at runtime rather than as a compile error.
// NEEDS VERIFICATION: confirm `'checkoutB2B'` is the exact runtime feature key Spartacus
// registers for this module once buildable (cross-check against
// `feature-libs/checkout/b2b/root/feature-name.ts` in the installed package).
import { CheckoutB2BRootModule } from '@spartacus/checkout/b2b/root';
import { CmsConfig, I18nConfig, provideConfig } from '@spartacus/core';
import { hamiltonCheckoutStepsConfig } from '../../../hamilton/checkout/config/hamilton-checkout-steps.config';
import { hamiltonCheckoutOccConfig } from '../../../hamilton/checkout/config/hamilton-checkout-occ-config';
import { HamiltonAccountPaymentTypeService } from '../../../hamilton/checkout/services/hamilton-account-payment-type.service';

@NgModule({
  declarations: [],
  imports: [CheckoutRootModule, CheckoutB2BRootModule],
  providers: [
    provideConfig(<CmsConfig>{
      featureModules: {
        [CHECKOUT_FEATURE]: {
          module: () => import('@spartacus/checkout/base').then((m) => m.CheckoutModule),
        },
      },
    }),
    // Checkout EPIC (US_136) - lazy-loads the B2B checkout module (PO/invoice payment type,
    // cost center, etc.) alongside the OOTB base checkout module above.
    provideConfig(<CmsConfig>{
      featureModules: {
        // 'checkoutB2B' - string-literal fallback for the missing `CHECKOUT_B2B_FEATURE`
        // export; see the import comment above for the TS2305 fix reasoning.
        checkoutB2B: {
          module: () => import('@spartacus/checkout/b2b').then((m) => m.CheckoutB2BModule),
        },
      },
    }),
    provideConfig(<I18nConfig>{
      i18n: {
        resources: { en: checkoutTranslationsEn },
        chunks: checkoutTranslationChunksConfig,
      },
    }),
    // Checkout EPIC (US_130 / US_136) - Hamilton's 3-step progress config (Addresses/Shipping/
    // Review & Pay, no payment step) - see hamilton-checkout-steps.config.ts.
    provideConfig(hamiltonCheckoutStepsConfig),
    // Checkout EPIC (US_132 / US_135) - custom OCC endpoint templates consumed by
    // HamiltonCheckoutApiService - see hamilton-checkout-occ-config.ts.
    provideConfig(hamiltonCheckoutOccConfig),
  ],
})
export class CheckoutFeatureModule {
  // Checkout EPIC (US_136) - injected purely for its instantiation side effect: this triggers
  // HamiltonAccountPaymentTypeService's `providedIn: 'root'` singleton to start running (and
  // subscribe to the active cart) as soon as the buyer's app loads this lazy checkout feature
  // module, well before they could reach a Review & Pay step. See the service's own class
  // comment for the full reasoning.
  constructor(protected hamiltonAccountPaymentTypeService: HamiltonAccountPaymentTypeService) {}
}
