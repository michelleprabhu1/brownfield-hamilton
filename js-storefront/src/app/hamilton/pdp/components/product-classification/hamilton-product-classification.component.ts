import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Feature, Product, ProductScope } from '@spartacus/core';
import { CurrentProductService } from '@spartacus/storefront';
import { Observable } from 'rxjs';

/**
 * `hamilton-product-classification` - a brand-new PDP component (not a renamed OOTB component).
 * CMS componentType `ProductClassificationSlot` (this repo has no backend-provided name for it -
 * see `../../config/hamilton-pdp-cms-config.ts`'s class comment for that caveat), placed into a
 * new `ProductClassification` content slot positioned right after `UpSelling` in
 * `ProductDetailsPageTemplate`'s slot order (see `../../config/hamilton-pdp-layout-config.ts`).
 *
 * Renders `Product.classifications` (each a classification group of `features`, each holding one
 * or more `featureValues`) as a "Product Classification" spec sheet, laid out in a responsive
 * two-column flow. `ProductScope.ATTRIBUTES` is what actually populates `classifications` on the
 * fetched `Product` (confirmed against the OCC `attributes` field list, `fields=classifications` -
 * `ProductScope.DETAILS` alone, unlike in `hamilton-summary.component.ts`, does NOT include it) -
 * the same scope requirement already documented in `hamilton-compare-page.component.ts`.
 *
 * `featureValueText()` mirrors `hamilton-compare-page.component.ts`'s own `findFeatureValue()`
 * value-joining logic (join every `featureValue.value` with ", "), reused here for a single
 * product's own features rather than comparing several products' values for the same feature.
 */
@Component({
  selector: 'hamilton-product-classification',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIf, NgForOf, AsyncPipe],
  templateUrl: './hamilton-product-classification.component.html',
  styleUrls: ['./hamilton-product-classification.component.scss'],
})
export class HamiltonProductClassificationComponent {
  product$: Observable<Product | null>;

  constructor(protected currentProductService: CurrentProductService) {
    this.product$ = this.currentProductService.getProduct(ProductScope.ATTRIBUTES);
  }

  featureValueText(feature: Feature): string {
    return (feature.featureValues ?? [])
      .map((featureValue) => featureValue.value)
      .filter((value): value is string => !!value)
      .join(', ');
  }
}
