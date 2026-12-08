import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { OrderEntry } from '@spartacus/cart/base/root';

import '../../models/hamilton-cart.model';

/**
 * US_123 (part number on the cart line) + US_129 (contract vs. list pricing and availability).
 *
 * RE-SCOPED (previously REVERTED): US_129's fields were originally sourced from the mock ERP
 * Price/Inventory integration (`hamiltonerpintegration` extension), removed, then this rendering
 * logic was stripped down to `partNumber` only. Per subsequent explicit direction ("list and
 * contract price concept will be OOTB. Inventory will be taken from OOTB stocklevel."), the
 * `listPrice`/`contractPrice`/`contractPricingApplied`/`availableQuantity`/`warehouseIsoCode`
 * fields are back on `OrderEntry` (see `hamilton-cart.model.ts`), now backed by
 * `CartEntryContractPricingPopulator` (native europe1 PriceRow/UserPriceGroup pricing) and
 * `CartEntryAvailabilityPopulator` (native StockLevel/warehousing extension) - no ERP dependency
 * either way. See `hamilton/cart/OOTB-COVERAGE-NOTES.md`'s US_129 section for the full history.
 *
 * NEEDS PO CONFIRMATION: `listPrice`/`contractPrice` are rendered here as raw numbers (no
 * currency/locale formatting) since this component has no `PriceDataFactory`/pipe wiring - the
 * OOTB `entry.totalPrice`/`entry.basePrice` fields Spartacus already formats elsewhere use
 * `PriceData` objects, not raw numbers; revisit once a currency-formatting decision is made for
 * this comparison display specifically.
 *
 * This is a plain composed component (not a CMS component) - designed to be embedded inside
 * `HamiltonCartItemComponent` (see ../cart-item/hamilton-cart-item.component.ts) for each cart
 * line.
 */
@Component({
  selector: 'hamilton-cart-item-pricing',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    @if (entry?.partNumber) {
      <div class="hamilton-cart-item-pricing">
        <!-- TODO i18n -->
        <span class="hamilton-cart-item-pricing__part-number">Part #: {{ entry?.partNumber }}</span>
      </div>
    }

    @if (entry?.listPrice != null) {
      <div class="hamilton-cart-item-pricing__price-comparison">
        @if (entry?.contractPricingApplied) {
          <!-- TODO i18n -->
          <span class="hamilton-cart-item-pricing__list-price hamilton-cart-item-pricing__list-price--struck">
            List: {{ entry?.listPrice }}
          </span>
          <span class="hamilton-cart-item-pricing__contract-price">
            Contract price: {{ entry?.contractPrice }}
          </span>
        } @else {
          <!-- TODO i18n -->
          <span class="hamilton-cart-item-pricing__list-price">List: {{ entry?.listPrice }}</span>
        }
      </div>
    }

    @if (entry?.availableQuantity != null) {
      <div class="hamilton-cart-item-pricing__availability">
        <!-- TODO i18n -->
        <span class="hamilton-cart-item-pricing__available-quantity">Available: {{ entry?.availableQuantity }}</span>
        @if (entry?.warehouseIsoCode) {
          <span class="hamilton-cart-item-pricing__warehouse"> ({{ entry?.warehouseIsoCode }})</span>
        }
      </div>
    }
  `,
})
export class HamiltonCartItemPricingComponent {
  @Input() entry: OrderEntry | null = null;
}
