import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductScope, ProductService, RoutingService } from '@spartacus/core';
import { MediaModule } from '@spartacus/storefront';
import { combineLatest, Observable, of } from 'rxjs';
import { distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { HamiltonCompareService } from '../../services/hamilton-compare.service';

/** Semantic route names (see `RoutingConfig`) for PLP (`category`) and search result pages. */
const COMPARE_BAR_ELIGIBLE_ROUTES = ['category', 'search'];

/**
 * Product Comparison EPIC (US_121) - "As a buyer, I want to see and manage the products I've
 * selected for comparison (view count, remove individual items, dismiss the whole comparison,
 * and jump to the comparison page) no matter what page I'm currently browsing."
 *
 * NOT a CMS component and NOT registered via a `cx` outlet - a comparison-in-progress is a
 * cross-page concern (a buyer builds up their comparison while browsing multiple PLP/SLP pages),
 * so it needs to render outside any single page's CMS slot structure. Repo-wide research found
 * no existing override of Spartacus's root `StorefrontComponent`/`cx-storefront` to hang a truly
 * global element off of, and the one prior precedent for "compose a Hamilton component directly
 * into a template" (`HamiltonCheckoutTermsGateComponent`, cart EPIC) was in the end never actually
 * wired into any template in this repo (confirmed by a repo-wide search for its selector) - so
 * there is no working precedent to extend either. Given that, this component is composed as a
 * sibling of `<cx-storefront>` directly in `app.component.html` (the smallest change that
 * achieves a truly page-independent element, versus authoring a full custom
 * `StorefrontComponent` override purely for this one bar).
 *
 * Visibility is data-driven: the bar renders only when the comparison list is non-empty AND the
 * buyer is on a PLP (`category`) or search results (`search`) page (see
 * `COMPARE_BAR_ELIGIBLE_ROUTES`, matched against `RoutingService`'s current `semanticRoute`) -
 * per US_121 the bar is scoped to browse/discovery pages rather than shown site-wide. It has
 * nothing to render whenever the comparison is empty - including immediately after the buyer uses
 * the close/dismiss control below, since that clears the underlying list via the same
 * `HamiltonCompareService.clearCompareList()` used elsewhere.
 *
 * Rendered as a sticky bottom drawer (fixed to the viewport bottom) with up to
 * `HamiltonCompareService.MAX_COMPARE_ITEMS` product-thumbnail slots (dashed placeholders for
 * unfilled slots), a top center handle to collapse/expand the drawer without losing the
 * in-progress comparison, and the existing compare-now/clear-all actions. Thumbnails are looked
 * up per product code via `ProductService.get(code, ProductScope.LIST)` (same scope Spartacus's
 * own search box/PLP tiles use for lightweight image+name+price data) since
 * `HamiltonCompareService` itself only persists product codes, not full product data.
 */
@Component({
  selector: 'hamilton-compare-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaModule],
  templateUrl: './hamilton-compare-bar.component.html',
  styleUrls: ['./hamilton-compare-bar.component.scss'],
})
export class HamiltonCompareBarComponent {
  readonly maxItems = HamiltonCompareService.MAX_COMPARE_ITEMS;

  /** Expanded by default; collapsed via the top toggle handle. */
  isOpen = true;

  compareList$: Observable<string[]>;

  /** True only while browsing a PLP (category) or search results page - see class comment. */
  isEligiblePage$: Observable<boolean>;

  /**
   * Always exactly `maxItems` long - real products for filled slots, `null` for the remaining
   * (dashed placeholder) slots - so the template can render a fixed 4-slot grid regardless of
   * how many products are currently selected.
   */
  slots$: Observable<Array<any | null>>;

  constructor(
    protected compareService: HamiltonCompareService,
    protected routingService: RoutingService,
    protected productService: ProductService
  ) {
    this.compareList$ = this.compareService.getCompareList$();

    this.isEligiblePage$ = this.routingService.getRouterState().pipe(
      map((routerState) =>
        COMPARE_BAR_ELIGIBLE_ROUTES.includes(routerState.state.semanticRoute ?? '')
      ),
      distinctUntilChanged()
    );

    this.slots$ = this.compareList$.pipe(
      switchMap((codes) =>
        codes.length
          ? combineLatest(codes.map((code) => this.productService.get(code, ProductScope.LIST)))
          : of([])
      ),
      map((products) => {
        const slots: Array<any | null> = products.filter((product) => !!product);
        while (slots.length < this.maxItems) {
          slots.push(null);
        }
        return slots;
      })
    );
  }

  toggleOpen(): void {
    this.isOpen = !this.isOpen;
  }

  onRemove(code: string): void {
    this.compareService.removeFromCompareList(code);
  }

  onDismiss(): void {
    this.compareService.clearCompareList();
  }

  onCompareNow(): void {
    // 'compare' route registered via RoutingConfig in the compare-page feature wiring (US_118-120
    // page component) - see hamilton-product-comparison-feature.module.ts.
    this.routingService.go({ cxRoute: 'compare' });
  }
}
