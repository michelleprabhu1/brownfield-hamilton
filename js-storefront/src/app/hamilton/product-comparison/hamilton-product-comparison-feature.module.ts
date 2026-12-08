import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RoutingConfig, provideConfig } from '@spartacus/core';
import { OutletPosition, ProductListOutlets, provideOutlet } from '@spartacus/storefront';
import { HamiltonCompareCheckboxComponent } from './components/compare-checkbox/hamilton-compare-checkbox.component';
import { HamiltonComparePageComponent } from './components/compare-page/hamilton-compare-page.component';
// Side-effect import only - registers the `Product.quoteOnly` TS module augmentation this
// feature's components reference (see that file's class comment). Not referenced by name.
import './models/hamilton-product-quote-only.model';

/**
 * Hamilton Product Comparison EPIC feature module (US_118/US_119/US_120/US_121).
 *
 * Registered in `spartacus-features.module.ts` alongside the other Hamilton feature modules
 * (see `HamiltonPdpFeatureModule`'s equivalent registration).
 *
 * US_121's "add a product to comparison from the listing" side is wired here via
 * `provideOutlet`, NOT `provideConfig(<CmsConfig>{ cmsComponents: {...} })` - unlike
 * `HamiltonAddToFavoritesComponent` (a brand-new CMS-slotted component on a CMS page template),
 * `HamiltonCompareCheckboxComponent` extends an *existing* OOTB CMS component
 * (`cx-product-list-item`/`cx-product-grid-item`) at one of its declared extension points
 * (`ProductListOutlets.ITEM_ACTIONS`), which is exactly what Spartacus's outlet mechanism is for -
 * see `hamilton-compare-checkbox.component.ts`'s class comment for the full outlet-choice
 * rationale (`AFTER`, not `REPLACE`, so the OOTB add-to-cart action is preserved alongside it).
 *
 * The `compare` route/page (US_118-120) is registered here via a plain `RouterModule.forChild`
 * route pointing straight at `HamiltonComparePageComponent`, paired with a `RoutingConfig` giving
 * that route's `cxRoute` its URL path - NOT the OOTB `PageLayoutComponent` + `CmsPageGuard`
 * pattern real Spartacus CMS pages use (confirmed via research against Quick Order/Saved Cart,
 * both of which render their body via a genuine CMS component bound into a slot). This is a
 * deliberate, documented deviation - see `hamilton-compare-page.component.ts`'s class comment and
 * `cms-content.impex`'s `CompareContent` slot comment for the full "structure vs instance" gap
 * this closes on the storefront side instead of the CMS side. `RoutingConfig`'s `compare` key
 * must match the Angular route's `data.cxRoute` value exactly, and its `paths` must match the
 * `label` (`compare`) already set on the `comparePage` `ContentPage` row in `cms-content.impex`,
 * so the URL a buyer lands on is consistent whether reached via direct link or via
 * `RoutingService.go({ cxRoute: 'compare' })` (see `hamilton-compare-bar.component.ts`'s
 * "Compare Now" action).
 */
@NgModule({
  declarations: [],
  imports: [
    HamiltonCompareCheckboxComponent,
    HamiltonComparePageComponent,
    RouterModule.forChild([
      {
        path: 'compare',
        component: HamiltonComparePageComponent,
        data: { cxRoute: 'compare' },
      },
    ]),
  ],
  providers: [
    provideOutlet({
      id: ProductListOutlets.ITEM_ACTIONS,
      position: OutletPosition.AFTER,
      component: HamiltonCompareCheckboxComponent,
    }),
    provideConfig(<RoutingConfig>{
      routing: {
        routes: {
          compare: {
            paths: ['compare'],
          },
        },
      },
    }),
  ],
})
export class HamiltonProductComparisonFeatureModule {}
