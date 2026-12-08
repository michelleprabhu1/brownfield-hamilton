import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthService, Product, RoutingService } from '@spartacus/core';
import { CurrentProductService } from '@spartacus/storefront';
import { AddToWishListModule } from '@spartacus/cart/wish-list/components/add-to-wishlist';
import { Observable } from 'rxjs';

/**
 * US_123 (PDP EPIC) - "Add to Favorites" / login prompt.
 *
 * AC1: signed-in buyer -> product saved via an API call to the commerce platform.
 * AC2: signed-out visitor -> a login prompt, not a silent no-op or an error.
 *
 * Per the story's explicit instruction, this EXTENDS (wraps) the OOTB Spartacus wish-list
 * feature rather than building a new save mechanism from scratch:
 * - `@spartacus/cart/wish-list` / `@spartacus/cart/wish-list/components/add-to-wishlist`
 *   (already wired in `spartacus/features/cart/wish-list-feature.module.ts`) implement AC1 in
 *   full - "favorites" in OOTB Spartacus is a Cart with `type=WISH_LIST`, saved via the same
 *   OCC cart-entry APIs as a regular cart, so no new hybris domain model or REST endpoint is
 *   needed for the save itself.
 * - AC2 is NOT relied upon as an unverified OOTB internal behaviour. Rather than assume the
 *   OOTB `<cx-add-to-wishlist>` button already redirects a guest to login (unconfirmed in this
 *   sandbox - no `@spartacus/cart` node_modules available to trace it), this component GATES
 *   the OOTB control behind an explicit `AuthService.isUserLoggedIn()` check: signed-in buyers
 *   see the real OOTB add-to-wishlist button (guaranteeing AC1 exactly as OOTB implements it);
 *   signed-out visitors see a Hamilton-owned "Add to Favorites" button that routes straight to
 *   login (guaranteeing AC2 unconditionally, regardless of OOTB's own guest handling).
 *
 * Build error fix (NG8002 "Can't bind to 'product' since it isn't a known property of
 * 'cx-add-to-wishlist'"): the `cx-add-to-wishlist` selector itself is correctly resolved by
 * the Angular compiler against this installed `@spartacus/cart` version (an unresolved/unknown
 * element would instead raise NG8001 "not a known element"), so the selector name was already
 * right. The compiler error is specifically that this OOTB component has no `product` `@Input` -
 * consistent with it being a CMS-driven component that, like `HamiltonAddToFavoritesComponent`
 * itself, sources the current product via `CurrentProductService` (DI) rather than via a
 * template binding. The `[product]="product"` binding below has been removed accordingly, and
 * the `product$`/current-product observable is now only used to gate rendering on "is there a
 * product to add" rather than to pass it down.
 *
 * This IS a CMS component (see `hamiltoncore-items.xml`'s `HamiltonAddToFavoritesComponent`
 * itemtype and `cms-content.impex`'s new `AddToFavorites` slot on `ProductDetailsPageTemplate`),
 * since it needs to be positioned within the existing CMS-driven PDP layout rather than composed
 * directly into a non-CMS parent template (unlike, e.g., the Cart EPIC's
 * `HamiltonCheckoutTermsGateComponent`). It therefore sources the current product via
 * `CurrentProductService` (DI) rather than an `@Input`, since a CMS-resolved component receives
 * no bindings from a parent template.
 */
@Component({
  selector: 'hamilton-add-to-favorites',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, AddToWishListModule],
  template: `
    <div class="hamilton-add-to-favorites">
      @if (isLoggedIn$ | async) {
        <!-- Signed-in buyer: OOTB wish-list add action, unmodified - satisfies AC1. -->
        @if (product$ | async) {
          <cx-add-to-wishlist></cx-add-to-wishlist>
        }
      } @else {
        <!-- TODO i18n -->
        <!-- Signed-out visitor: Hamilton-owned login prompt, never a silent save/error - satisfies AC2. -->
        <button
          type="button"
          class="hamilton-add-to-favorites__login-prompt-button"
          (click)="onAddToFavoritesClick()"
        >
          Add to Favorites
        </button>
      }
    </div>
  `,
})
export class HamiltonAddToFavoritesComponent {
  // Typed as `Observable<Product | null>` to match `CurrentProductService.getProduct()`'s
  // documented signature (no other call site in this repo to cross-check against - no
  // node_modules available in this sandbox to confirm directly). `| null` covers the
  // "no current product resolved yet" case, consistent with the `@if (product$ | async)`
  // gate in the template above.
  product$: Observable<Product | null>;
  isLoggedIn$: Observable<boolean>;

  constructor(
    protected currentProductService: CurrentProductService,
    protected authService: AuthService,
    protected routingService: RoutingService
  ) {
    this.product$ = this.currentProductService.getProduct();
    this.isLoggedIn$ = this.authService.isUserLoggedIn();
  }

  onAddToFavoritesClick(): void {
    // AC2 - route the guest straight to login instead of attempting (and failing/no-op'ing) the
    // save, and instead of rendering the OOTB control at all for a signed-out visitor.
    this.routingService.go({ cxRoute: 'login' });
  }
}
