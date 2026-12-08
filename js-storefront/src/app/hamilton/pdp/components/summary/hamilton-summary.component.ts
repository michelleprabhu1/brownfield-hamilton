import { AsyncPipe, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Product, TranslatePipe } from '@spartacus/core';
import { AddToCartComponent } from '@spartacus/cart/base/components/add-to-cart';
import { CartItemComponentOptions } from '@spartacus/cart/base/root';
import { CurrentProductService } from '@spartacus/storefront';
import { ProductImageZoomProductImagesComponent } from '@spartacus/product/image-zoom/components';
import { Observable } from 'rxjs';

/**
 * `hamilton-summary` - a brand-new, all-in-one PDP "Summary" panel. CMS componentType
 * `ProductSummarySlot` (this repo has no backend-provided name for a new componentType, so this
 * is assumed/invented - flag it if the backend team uses a different code), placed into the real
 * OOTB `Summary` content slot on `ProductDetailsPageTemplate`
 * (`layoutConfig.layoutSlots.ProductDetailsPageTemplate.slots`, confirmed via
 * `node_modules/@spartacus/storefront/fesm2022/spartacus-storefront.mjs`) - `Summary` is the OOTB
 * accelerator's single, page-wide PDP slot that normally hosts several separate components
 * (images, intro, variants, summary/price, add-to-cart) stacked/arranged by CSS. This component
 * instead consolidates the two columns' worth of that content into ONE component:
 *
 * - Left: product imagery, via `<cx-product-images>`. This app has `ProductImageZoomFeatureModule`
 *   active (`spartacus-features.module.ts`), which re-registers CMS componentType
 *   `ProductImagesComponent` to `ProductImageZoomProductImagesComponent`
 *   (`@spartacus/product/image-zoom/components`, a `ProductImagesComponent` subclass with the same
 *   `cx-product-images` selector) rather than the plain `@spartacus/storefront` base class - that
 *   subclass is imported here (not the base class) so this component's own template compilation
 *   resolves `<cx-product-images>` to the same zoom-enabled gallery actually live elsewhere on this
 *   PDP, i.e. its "default functionality". It sources the current product itself via
 *   `CurrentProductService`, so no input binding is needed here.
 * - Right: `code`, `name`, `summary`, `manufacturer`, `availableForPickup`, `price.formattedValue`,
 *   `stock.stockLevelStatus` read directly off the `Product` resolved below, plus the quantity
 *   selector + Add to Cart button via `<cx-add-to-cart>` (`AddToCartComponent`,
 *   `@spartacus/cart/base/components/add-to-cart`), which already contains the
 *   `cx-item-counter`-based quantity field internally - reused here rather than rebuilding
 *   quantity/cart logic from scratch.
 *
 * `ProductScope.DETAILS` (this component's default scope, same as `CurrentProductService`'s own
 * `DEFAULT_PRODUCT_SCOPE`) already covers every field listed above: `code`/`manufacturer`/
 * `availableForPickup`/`price(DEFAULT)`/`stock(DEFAULT)` are in the `details` OCC field list
 * itself, and `name`/`summary` arrive via Spartacus's own `loadingScopes.product.details.include`
 * (DETAILS implicitly also loads LIST, which is where `name`/`summary` come from) - the same
 * reasoning already documented in `hamilton-compare-page.component.ts`.
 *
 * DI note: `<cx-add-to-cart>` (`AddToCartComponent`) requires a `CmsComponentData` instance to be
 * resolvable from its injector - normally supplied by the CMS `ComponentWrapperDirective` that
 * renders whichever CMS component a slot resolves to. This works here WITHOUT any extra
 * `providers` because `HamiltonSummaryComponent` is itself the CMS-resolved component for this
 * slot, so it already sits inside that same `ComponentWrapperDirective`-provided injector - see
 * `@spartacus/order`'s own `OrderConsignedEntriesComponent`, which nests a bare `<cx-add-to-cart>`
 * the same way, for the OOTB precedent this relies on. `[options]="addToCartOptions"` is bound
 * for explicitness even though `AddToCartComponent`'s own compiled template already guards every
 * `options` read with `?.`, so an unbound `options` wouldn't throw either way.
 *
 * CONTENT-MODELING CAVEAT (flagged, not resolved by this component - a CMS/backend decision): if
 * the backend's CMS content for the `Summary` slot ALSO contains separate `ProductImagesComponent`/
 * `ProductIntroComponent`/`ProductSummaryComponent`/`ProductAddToCartComponent` instances, the slot
 * would render duplicated content (two image galleries, two prices, two Add to Cart buttons,
 * etc.) alongside this consolidated component. Making `ProductSummarySlot` the `Summary` slot's
 * only component instance is a backend/CCv2 content change outside this repo.
 */
@Component({
  selector: 'hamilton-summary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgIf,
    AsyncPipe,
    TranslatePipe,
    ProductImageZoomProductImagesComponent,
    AddToCartComponent,
  ],
  templateUrl: './hamilton-summary.component.html',
  styleUrls: ['./hamilton-summary.component.scss'],
})
export class HamiltonSummaryComponent {
  product$: Observable<Product | null>;

  /** See this file's class comment (DI note). */
  readonly addToCartOptions: CartItemComponentOptions = {};

  constructor(protected currentProductService: CurrentProductService) {
    this.product$ = this.currentProductService.getProduct();
  }
}
