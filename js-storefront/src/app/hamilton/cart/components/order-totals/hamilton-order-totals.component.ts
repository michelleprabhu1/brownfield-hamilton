import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Observable } from 'rxjs';
import { ActiveCartFacade, Cart } from '@spartacus/cart/base/root';

/**
 * US_126 - Cart totals breakdown: Subtotal, Estimated Tax, Total; no
 * shipping amount shown until a shipping address has been entered (shipping
 * cost is unknown until checkout, per the story's explicit AC).
 *
 * No backend changes were needed for this story (see task #41 completion
 * note) - `AbstractOrderData` (the OOTB base class behind `CartData`) already
 * exposes `subTotal`, `totalTax`, `totalPriceWithTax`, and `deliveryCost` as
 * confirmed directly against the generated OOTB source at
 * `bin/platform/bootstrap/gensrc/de/hybris/platform/commercefacades/order/data/AbstractOrderData.java`.
 * This component is a thin display-only wrapper around those existing
 * `Cart` fields via the OOTB `ActiveCartFacade.getActive()` observable - it
 * intentionally reimplements the OOTB order-summary/cart-totals CMS
 * component's layout only far enough to enforce this story's specific
 * "Subtotal / Estimated Tax / Total, no shipping until address exists" rule,
 * rather than reusing the OOTB totals block as-is.
 *
 * NEEDS VERIFICATION: the OOTB CMS component type this should register
 * against (likely `OrderSummaryComponent` / `CartTotalsComponent`, rendered
 * on the cart page's order-summary slot) could not be confirmed - node_modules
 * for `@spartacus/cart`/`@spartacus/storefront` is unavailable in this
 * sandbox. See `hamilton-cart-feature.module.ts` for the best-effort CMS
 * mapping this was registered under, and confirm/adjust once buildable.
 *
 * "Shipping address has been entered" is read from `cart.deliveryAddress`
 * being present. NEEDS PO CONFIRMATION: confirm this is the correct signal -
 * an alternative reading is "a delivery mode has been selected"
 * (`cart.deliveryItemsQuantity`/`deliveryMode` also exist on some OOTB cart
 * shapes), which typically happens one step later in checkout than the
 * address step. Address-present was chosen since it is the earliest point at
 * which a real shipping cost could plausibly be computed and matches the
 * story text's literal wording ("until a shipping address has been
 * entered").
 */
@Component({
  selector: 'hamilton-order-totals',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    @if (cart$ | async; as cart) {
      <div class="hamilton-order-totals">
        @if (cart.subTotal?.formattedValue) {
          <!-- TODO i18n -->
          <div class="hamilton-order-totals__row">
            <span>Subtotal</span>
            <span>{{ cart.subTotal?.formattedValue }}</span>
          </div>
        }

        @if (cart.totalTax?.formattedValue) {
          <!-- TODO i18n -->
          <div class="hamilton-order-totals__row">
            <span>Estimated Tax</span>
            <span>{{ cart.totalTax?.formattedValue }}</span>
          </div>
        }

        @if (cart.deliveryAddress && cart.deliveryCost?.formattedValue) {
          <!-- TODO i18n -->
          <div class="hamilton-order-totals__row">
            <span>Shipping</span>
            <span>{{ cart.deliveryCost?.formattedValue }}</span>
          </div>
        }

        @if (cart.totalPriceWithTax?.formattedValue) {
          <!-- TODO i18n -->
          <div class="hamilton-order-totals__row hamilton-order-totals__row--total">
            <span>Total</span>
            <span>{{ cart.totalPriceWithTax?.formattedValue }}</span>
          </div>
        }
      </div>
    }
  `,
})
export class HamiltonOrderTotalsComponent {
  cart$: Observable<Cart>;

  constructor(protected activeCartFacade: ActiveCartFacade) {
    this.cart$ = this.activeCartFacade.getActive();
  }
}
