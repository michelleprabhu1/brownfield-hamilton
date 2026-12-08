import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Optional } from '@angular/core';
import { Product } from '@spartacus/core';
import { OutletContextData, ProductListItemContext } from '@spartacus/storefront';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { HamiltonCompareService } from '../../services/hamilton-compare.service';

/**
 * Product Comparison EPIC (US_121) - "As a buyer, I want to add/remove a product to/from my
 * active comparison directly from the product listing (PLP/SLP)."
 *
 * Registered onto the OOTB `cx-product-list-item` / `cx-product-grid-item` tile via
 * `provideOutlet({ id: ProductListOutlets.ITEM_ACTIONS, position: OutletPosition.AFTER, ... })`
 * in `hamilton-product-comparison-feature.module.ts` - `AFTER` (not `REPLACE`) so this checkbox
 * sits alongside the OOTB add-to-cart action rather than clobbering it, matching the precedent
 * found in `@spartacus/estimated-delivery-date`'s `ShowEstimatedDeliveryDateModule` (the only
 * real `provideOutlet` usage found anywhere in node_modules during research for this story).
 *
 * Sources "which product is this tile for" via DI (`ProductListItemContext`), NOT an `@Input` -
 * confirmed via research that neither `cx-product-list-item` nor `cx-product-grid-item` bind a
 * `context:` value on their `ITEM_ACTIONS` outlet, so an injected component has no template
 * binding to receive; `ProductListItemContext.product$` is the documented DI-based channel the
 * tile itself uses internally for this exact purpose. `@Optional()` guards the (unexpected, but
 * cheap-to-guard-against) case of this component ever being rendered outside a product-list-item
 * tile context - typed `T | null` (not `T | undefined`) on both constructor params since that is
 * what Angular's DI actually supplies for an unresolved `@Optional()` dependency.
 */
@Component({
  selector: 'hamilton-compare-checkbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  host: {
    class: 'hamilton-compare-checkbox-container'
  },
  styleUrls: ['./hamilton-compare-checkbox.component.scss'],
  template: `
    @if (product$ | async; as product) {
      <label class="hamilton-compare-checkbox">
        <input
          type="checkbox"
          [checked]="isInCompareList(product.code)"
          [disabled]="isAddDisabled(product.code)"
          (change)="onToggle(product.code)"
        />
        <!-- TODO i18n -->
        Compare
      </label>
    }
  `,
})
export class HamiltonCompareCheckboxComponent {
  product$: Observable<Product | undefined>;

  constructor(
    protected compareService: HamiltonCompareService,
    @Optional() protected productListItemContext: ProductListItemContext | null,
    @Optional() protected outletContextData: OutletContextData<Product> | null
  ) {
    // ProductListItemContext is the documented channel for the OOTB product tile; falling back to
    // OutletContextData covers any future outlet host that does pass an explicit `context:`
    // binding instead, without this component needing to know which one it's hosted in. Defaults
    // to `of(undefined)` (a real, always-subscribable Observable) rather than leaving `product$`
    // itself possibly `undefined` when neither DI source resolves, so any future direct
    // `.subscribe()`/`.pipe()` caller (not just the template's `async` pipe) stays safe.
    // Explicitly typed (rather than left to inference) because `product$`/`context$` are
    // `Observable<Product>` while the `of(undefined)` fallback is `Observable<undefined>` - without
    // a shared target type, `??` infers a union of two differently-parameterized Observable
    // classes (`Observable<Product> | Observable<undefined>`, not `Observable<Product | undefined>`),
    // and TypeScript cannot resolve `.pipe()`'s overloads against that union - it was surfacing as
    // "TS2554: Expected 0 arguments, but got 1" on the `.pipe(map(...))` call below once the real
    // `@spartacus/storefront` types were restored (see hamilton-product-quote-only.model.ts's own
    // comment for the unrelated ambient-module bug that had been masking this file's type-check
    // entirely until now).
    const source$: Observable<Product | undefined> =
      this.productListItemContext?.product$ ?? this.outletContextData?.context$ ?? of(undefined);
    this.product$ = source$.pipe(map((product) => product ?? undefined));
  }

  isInCompareList(code: string | undefined): boolean {
    return !!code && this.compareService.isInCompareList(code);
  }

  // Only disable *adding* a not-yet-selected product once the list is full - a product already
  // in the list must always remain removable, even while the list is full.
  isAddDisabled(code: string | undefined): boolean {
    return !!code && !this.compareService.isInCompareList(code) && this.compareService.isCompareListFull();
  }

  onToggle(code: string | undefined): void {
    if (!code) {
      return;
    }
    this.compareService.toggleCompareListItem(code);
  }
}
