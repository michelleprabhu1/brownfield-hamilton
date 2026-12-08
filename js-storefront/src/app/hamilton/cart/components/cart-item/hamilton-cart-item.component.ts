import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { ActiveCartFacade, OrderEntry } from '@spartacus/cart/base/root';

import { HamiltonCartItemPricingComponent } from '../cart-item-pricing/hamilton-cart-item-pricing.component';

/**
 * US_123 (cart line: part number, description, list price, quantity,
 * subtotal, update/remove actions) and US_125 (explicit Update button +
 * Remove Line Item action).
 *
 * DESIGN DECISION - composition over inheritance, and why: the standard/
 * documented Spartacus deep-customization technique for a component like the
 * OOTB `cx-cart-item` (`CartItemComponent`, from `@spartacus/cart/base/components`)
 * is an Angular provider-override - `providers: [{ provide: CartItemComponent,
 * useClass: HamiltonCartItemComponent }]` registered on the feature module -
 * which is usually paired with class inheritance (`extends CartItemComponent`)
 * so the override can reuse the OOTB component's internal update/remove
 * logic. That inheritance route needs the OOTB class's exact constructor
 * injection signature to write a valid `super(...)` call, and
 * `node_modules/@spartacus/cart` is not available in this sandbox (git-ignored,
 * not checked into the repo) to confirm it - guessing at that signature risks
 * shipping code that fails to compile. This component is therefore written as
 * a full standalone reimplementation instead, built only on the stable,
 * publicly-documented `ActiveCartFacade` API (`updateEntry`/`removeEntry`) for
 * cart mutations rather than any OOTB component internals. It still exposes
 * the same `item`/`readonly`/`cartId`/`cartIsLoading`/`compact` `@Input()`
 * names the OOTB `CartItemComponent` is believed to expose, so that if the
 * provider-override wiring below in `hamilton-cart-feature.module.ts` is used,
 * the OOTB parent template's existing property bindings continue to resolve.
 *
 * NEEDS VERIFICATION: confirm this `@Input()`/`@Output()` surface against the
 * real installed `@spartacus/cart` `CartItemComponent` once node_modules is
 * available, and confirm whether `useClass` (full swap, this approach) or
 * `useExisting` + inheritance (thinner override reusing OOTB internals) is
 * preferred by the team going forward.
 *
 * The Update button is explicit (a local `UntypedFormControl` + button,
 * rather than the debounced auto-update pattern some OOTB Spartacus cart item
 * layouts use) because US_125's acceptance criteria specifically calls for
 * "the buyer can change the quantity and click Update to see reflected
 * totals" as a discrete action.
 *
 * Header cart counter sync (US_125's second AC) requires no additional code
 * here: `ActiveCartFacade.updateEntry()`/`removeEntry()` dispatch through the
 * same NgRx cart store that the OOTB mini-cart/header counter component
 * already subscribes to, so any successful update/remove here is reflected in
 * the header automatically, same as it would be for the OOTB component.
 */
@Component({
  selector: 'hamilton-cart-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, HamiltonCartItemPricingComponent],
  template: `
    @if (item) {
      <div class="hamilton-cart-item" [class.hamilton-cart-item--compact]="compact">
        @if (item.product?.images) {
          <img
            class="hamilton-cart-item__image"
            [src]="primaryImageUrl"
            [alt]="item.product?.name || ''"
          />
        }

        <div class="hamilton-cart-item__details">
          <!-- TODO i18n -->
          <span class="hamilton-cart-item__name">{{ item.product?.name }}</span>

          <hamilton-cart-item-pricing [entry]="item"></hamilton-cart-item-pricing>

          @if (!readonly) {
            <div class="hamilton-cart-item__quantity-row">
              <!-- TODO i18n -->
              <label [attr.for]="quantityInputId">Quantity</label>
              <input
                [id]="quantityInputId"
                type="number"
                min="1"
                [formControl]="quantityControl"
              />
              <!-- TODO i18n -->
              <button
                type="button"
                class="hamilton-cart-item__update-button"
                [disabled]="cartIsLoading || quantityControl.value === item.quantity"
                (click)="onUpdate()"
              >
                Update
              </button>
              <!-- TODO i18n -->
              <button
                type="button"
                class="hamilton-cart-item__remove-button"
                [disabled]="cartIsLoading"
                (click)="onRemove()"
              >
                Remove Line Item
              </button>
            </div>
          }

          @if (item.totalPrice?.formattedValue) {
            <!-- TODO i18n -->
            <span class="hamilton-cart-item__subtotal">Subtotal: {{ item.totalPrice?.formattedValue }}</span>
          }
        </div>
      </div>
    }
  `,
})
export class HamiltonCartItemComponent implements OnChanges {
  @Input() item: OrderEntry | null = null;
  @Input() readonly = false;
  @Input() compact = false;
  @Input() cartId?: string;
  @Input() cartIsLoading = false;

  @Output() remove = new EventEmitter<OrderEntry>();

  readonly quantityInputId = 'hamilton-cart-qty-' + Math.random().toString(36).slice(2);
  quantityControl = new UntypedFormControl(1);

  constructor(protected activeCartFacade: ActiveCartFacade) {}

  get primaryImageUrl(): string | undefined {
    // NEEDS VERIFICATION: exact shape of `item.product.images` (PRIMARY vs first entry, cartIcon/thumbnail format
    // key) could not be confirmed against real `@spartacus/core` typings in this sandbox - mirrors the same
    // format-key convention already used by the PDP EPIC's acceleratorImageFormatMapping ("cartIcon"/"thumbnail").
    const images = this.item?.product?.images as unknown as Record<string, { url?: string }> | undefined;
    return images?.['PRIMARY']?.['url'] ?? (images?.['cartIcon'] as unknown as { url?: string })?.url;
  }

  ngOnChanges(): void {
    if (this.item?.quantity != null) {
      this.quantityControl.setValue(this.item.quantity);
    }
  }

  onUpdate(): void {
    if (!this.item || this.item.entryNumber == null) {
      return;
    }
    this.activeCartFacade.updateEntry(this.item.entryNumber, this.quantityControl.value);
  }

  onRemove(): void {
    if (!this.item) {
      return;
    }
    this.activeCartFacade.removeEntry(this.item);
    this.remove.emit(this.item);
  }
}
