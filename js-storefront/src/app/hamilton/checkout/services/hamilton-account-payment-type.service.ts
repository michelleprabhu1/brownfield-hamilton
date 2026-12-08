import { Injectable, OnDestroy } from '@angular/core';
import { ActiveCartFacade } from '@spartacus/cart/base/root';
import { CheckoutPaymentTypeFacade } from '@spartacus/checkout/b2b/root';
import { Subscription } from 'rxjs';
import { filter, take } from 'rxjs/operators';

/**
 * Checkout EPIC (US_136) - "As a buyer, I want to place my order using a purchase order /
 * invoice-based method..." with no online-payment-capture flow shown to the buyer at all
 * (see hamilton-checkout-steps.config.ts's class comment - the OOTB PAYMENT_TYPE/PAYMENT_DETAILS
 * steps are omitted from the buyer-facing progress/step flow entirely).
 *
 * The B2B checkout guards/flow still require a CheckoutPaymentTypeFacade payment type to be set
 * on the cart before order placement is allowed to proceed (this is a platform-level checkout
 * state requirement, not a buyer-facing choice for Hamilton - PO/invoice, i.e. B2BPaymentTypeEnum
 * ACCOUNT, is the only payment type Hamilton supports). Rather than showing the buyer an
 * unnecessary "choose a payment type" step just to satisfy that guard, this service sets it
 * programmatically, once, as soon as the buyer has an active/stable cart.
 *
 * Registered as `providedIn: 'root'` and injected into CheckoutFeatureModule's constructor
 * purely for its instantiation side effect (see checkout-feature.module.ts) - Angular
 * instantiates a `providedIn: 'root'` singleton the first time it's injected anywhere, so
 * injecting it into the lazy-loaded CheckoutFeatureModule's constructor guarantees it starts
 * running as soon as the buyer's app loads the checkout feature (well before they could reach
 * a Review & Pay step), without needing to hang it off any particular component's lifecycle.
 *
 * `CheckoutPaymentTypeFacade` is now imported directly from `@spartacus/checkout/b2b/root`
 * (build error NG2003 fix - a constructor parameter typed `any` gives Angular's DI no
 * injection token to resolve). The class is confirmed to exist at that import path/package
 * for this installed `@spartacus/checkout` `~221121.13.1` version (it's the documented
 * rename target of the older `PaymentTypeService`, and `@spartacus/checkout/b2b/root` is
 * the real entry point mapped to `feature-libs/checkout/b2b/root` in this package's own
 * build config). NEEDS VERIFICATION once buildable: the exact `setPaymentType(cartId,
 * paymentType, purchaseOrderNumber?)` method signature - the optional PO number argument
 * may need to be sourced from a buyer-entered field once US_136's PO-number UI is built.
 */
@Injectable({ providedIn: 'root' })
export class HamiltonAccountPaymentTypeService implements OnDestroy {
  protected static readonly ACCOUNT_PAYMENT_TYPE = 'ACCOUNT';

  protected subscription: Subscription;

  constructor(
    protected activeCartFacade: ActiveCartFacade,
    protected checkoutPaymentTypeFacade: CheckoutPaymentTypeFacade
  ) {
    this.subscription = this.activeCartFacade
      .isStable()
      .pipe(
        filter((isStable) => isStable),
        take(1)
      )
      .subscribe(() => this.setAccountPaymentType());

      // Set ACCOUNT only once a delivery address is on the cart.
      // Setting it earlier puts the cart in the B2B pay-on-account branch, where SAP only
      // accepts addresses belonging to a cost centre's B2B unit — Hamilton has no cost
      // centres, so every address gets rejected with "Invalid address id for current cart".
      this.subscription = this.activeCartFacade
        .getActive()
        .pipe(
          filter((cart) => !!cart?.deliveryAddress?.id),
          take(1)
        )
        .subscribe(() => this.setAccountPaymentType());
  }

  protected setAccountPaymentType(): void {
    this.checkoutPaymentTypeFacade?.setPaymentType?.(HamiltonAccountPaymentTypeService.ACCOUNT_PAYMENT_TYPE);
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
