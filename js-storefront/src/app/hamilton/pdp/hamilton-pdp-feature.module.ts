import { NgModule } from '@angular/core';
import { CmsConfig, provideConfig } from '@spartacus/core';
import { PAGE_LAYOUT_HANDLER } from '@spartacus/storefront';
import { HamiltonAddToFavoritesComponent } from './components/add-to-favorites/hamilton-add-to-favorites.component';
import { HamiltonProductClassificationComponent } from './components/product-classification/hamilton-product-classification.component';
import { HamiltonSummaryComponent } from './components/summary/hamilton-summary.component';
import { hamiltonPdpCmsConfig } from './config/hamilton-pdp-cms-config';
import { hamiltonPdpLayoutConfig } from './config/hamilton-pdp-layout-config';
import { hamiltonPdpOccConfig } from './config/hamilton-pdp-occ-config';
import { HamiltonPdpSlotVisibilityLayoutHandler } from './layout/hamilton-pdp-slot-visibility.layout-handler';

// Side-effect import only - registers the `Product.leadTime` TS module augmentation this
// module's (and any future PDP component's) code relies on, mirroring
// `hamilton-product-comparison-feature.module.ts`'s equivalent import of
// `hamilton-product-quote-only.model.ts`.
import './models/hamilton-product-pdp-fields.model';

/**
 * Hamilton PDP EPIC feature module (US_123 - Add to Favorites / login prompt; US_064 - Lead
 * Times indicator custom field/config; `HamiltonSummaryComponent`/
 * `HamiltonProductClassificationComponent` - see `./config/hamilton-pdp-cms-config.ts` for exactly
 * which OOTB CMS componentTypes each is currently mapped onto).
 *
 * Mirrors the now-reverted PDP EPIC's own feature module convention (see
 * `HamiltonCartFeatureModule`'s class comment, which references it): a brand-new CMS component
 * type is registered via `provideConfig(<CmsConfig>{ cmsComponents: {...} })`, mapping the
 * `HamiltonAddToFavoritesComponent` itemtype (declared in `hamiltoncore-items.xml`, bound to the
 * `AddToFavorites` slot on `ProductDetailsPageTemplate` in `cms-content.impex`) to this Angular
 * component - rather than a DI provider override or plain composed component, since this is a
 * genuinely new PDP section (not an override of an existing OOTB CMS-slotted component).
 *
 * `hamiltonPdpOccConfig` is provided here (rather than app-wide) for the same reason - it's the
 * PDP EPIC's own OCC `fields=` override, scoped to this feature module like the Checkout EPIC's
 * `hamiltonCheckoutOccConfig` is scoped to `checkout-feature.module.ts`.
 *
 * `hamiltonPdpCmsConfig` registers `HamiltonSummaryComponent`/`HamiltonProductClassificationComponent`;
 * `hamiltonPdpLayoutConfig` sets the PDP page template's slot order (may now be partially redundant
 * with `hamiltonPdpCmsConfig`'s current approach of overriding existing OOTB componentTypes rather
 * than introducing new slots - see that file's own class comment).
 *
 * `HamiltonPdpSlotVisibilityLayoutHandler` is registered directly as a provider (not via
 * `provideConfig`) because `PAGE_LAYOUT_HANDLER` is a plain Angular multi-provider `InjectionToken`
 * (`@spartacus/storefront`), not a Spartacus `Config` shape - `PageLayoutService` collects every
 * such handler and runs them, in order, on every page template's resolved CMS slot list. See that
 * class's own comment, and `../config/hamilton-pdp-slot-visibility.config.ts` (the file to actually
 * edit for per-slot, per-breakpoint visibility), for the full mechanism.
 */
@NgModule({
  declarations: [],
  imports: [HamiltonAddToFavoritesComponent, HamiltonSummaryComponent, HamiltonProductClassificationComponent],
  providers: [
    provideConfig(<CmsConfig>{
      cmsComponents: {
        HamiltonAddToFavoritesComponent: {
          component: HamiltonAddToFavoritesComponent,
        },
      },
    }),
    provideConfig(hamiltonPdpOccConfig),
    provideConfig(hamiltonPdpCmsConfig),
    provideConfig(hamiltonPdpLayoutConfig),
    {
      provide: PAGE_LAYOUT_HANDLER,
      useClass: HamiltonPdpSlotVisibilityLayoutHandler,
      multi: true,
    },
  ],
})
export class HamiltonPdpFeatureModule {}
