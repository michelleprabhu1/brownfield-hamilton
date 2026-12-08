import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Product, ProductScope, ProductService } from '@spartacus/core';
import { ActiveCartFacade } from '@spartacus/cart/base/root';
import { AddToCartModule } from '@spartacus/cart/base/components/add-to-cart';
import { QuoteRequestButtonModule } from '@spartacus/quote/components/request-button';
import { MediaModule } from '@spartacus/storefront';
import { Observable, combineLatest, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { HamiltonCompareService } from '../../services/hamilton-compare.service';

interface HamiltonCompareSpecRow {
  featureName: string;
  valuesByCode: { [productCode: string]: string };
}

interface HamiltonCompareSpecGroup {
  classificationName: string;
  rows: HamiltonCompareSpecRow[];
}

/**
 * A single row of the unified comparison `<table>` (see `buildTableRows()`), discriminated by
 * `type` so the template can render a full-width classification toggle row versus a normal
 * "label + one cell per product" data row without needing two separate `<table>`s per
 * classification group (the previous design's structure, which reset alternating-row striping at
 * every group boundary instead of running continuously down the whole page).
 */
type HamiltonCompareTableRow =
  | { type: 'group-header'; classificationName: string }
  | { type: 'data'; label: string; cells: string[]; isAltRow: boolean };

const NO_VALUE_PLACEHOLDER = '—';

/**
 * Product Comparison EPIC - the actual comparison page (US_118 side-by-side columns, US_119
 * aligned specifications, US_120 per-product purchase action).
 *
 * NOT a CMS-slotted component - see this feature's `hamilton-product-comparison-feature.module.ts`
 * class comment and `cms-content.impex`'s `CompareContent` slot comment for the full rationale:
 * this component is rendered by a dedicated Angular route (`compare`) registered directly in the
 * feature module, with the CMS `comparePage`/`CompareProductsPageTemplate` providing only the
 * shared header/nav/footer chrome (rendered globally by `cx-storefront`) and page-level metadata
 * (title strings in cms-content_en.impex/cms-content_de.impex) - NOT this component's own body.
 * Repo-wide research found no OOTB Spartacus example of this "route bypasses PageLayoutComponent"
 * shape (Quick Order/Saved Cart both render via a genuine CMS component in a bound slot instead) -
 * flagged here as a deliberate, documented deviation from that norm, not an oversight.
 *
 * US_118 (side-by-side columns): each compared product code (from `HamiltonCompareService`) is
 * resolved to a full `Product` via `ProductService.get(code, [DETAILS, ATTRIBUTES, PRICE])` -
 * `ATTRIBUTES` is required for `classifications` to be populated (confirmed against OOTB
 * `ProductAttributesComponent`, which is the PDP's own spec-table component and the direct model
 * for US_119 below); `PRICE` so `cx-add-to-cart` (US_120) has the pricing data it needs. `DETAILS`
 * implicitly also loads `LIST` (see Spartacus's own `loadingScopes.product.details.include`
 * config), which is where `name`/`summary`/`purchasable` actually come from despite not being
 * requested as their own scope.
 *
 * US_119 (aligned specifications): `buildSpecGroups()` computes the UNION of
 * classification/feature names across every compared product (not just the first product's own
 * attribute set), so every row is aligned across columns and a product missing a given
 * classification/feature entirely (a real possibility - the story's Acceptance Criteria are
 * PIM/category-driven, i.e. category-specific attribute sets) shows the dash placeholder
 * (`NO_VALUE_PLACEHOLDER`) in that cell rather than the row silently collapsing to only the
 * intersection of attributes. Each classification renders as its own collapsible group
 * (`expandedClassifications`) - "expandable" per the story text - defaulting to collapsed so a
 * product with many classifications doesn't overwhelm the page on first load.
 *
 * US_120 (context-aware purchase action): reads the new `Product.quoteOnly` flag (see
 * `hamiltoncore-items.xml`/`ProductQuoteOnlyPopulator` for the full US_065-dependency-gap
 * rationale) - `false`/unset renders the OOTB `<cx-add-to-cart>` unmodified (mirrors
 * `HamiltonAddToFavoritesComponent`'s "extend OOTB, don't reinvent" convention); `true` renders a
 * Hamilton-owned "Request Quote" action that silently adds one unit of that single product to the
 * active cart (`ActiveCartFacade.addEntry`, NOT the OOTB multi-item `cx-add-to-cart` UI, since a
 * quote request should be scoped to just this one product) and then surfaces the already-wired
 * OOTB `<cx-quote-request-button>` (`@spartacus/quote/components/request-button`, already
 * registered in `quote-feature.module.ts` but never invoked from any page in this repo until now)
 * to actually start the quote draft from that cart - reusing the existing OOTB quote flow rather
 * than building a new one, since no OOTB single-product "Request Quote" control exists (confirmed
 * by research: `QuoteRequestButtonComponent` itself takes no product input and only knows how to
 * turn "whatever is in the active cart right now" into a draft quote).
 *
 * Redesign (single unified table, `coreSpecRows` + alternating striping): the page previously
 * rendered products as flex columns with a *separate* `<table>` per classification group below
 * (each restarting row-striping at row 1). It's now one `<table>` end to end - a product-columns
 * header row, a fixed block of `coreSpecRows` (the Product fields explicitly called out for this
 * comparison: categories, configurable, description, manufacturer, multidimensional, name,
 * productTypes, purchasable, availableForPickup, summary), then the same expandable
 * classification groups as before. `buildTableRows()` flattens all of that into one ordered list
 * so `isAltRow` can alternate continuously down the whole page instead of resetting per group.
 * Responsiveness is handled the same way most comparison-table UIs handle an unbounded number of
 * product columns on narrow viewports: the table scrolls horizontally inside
 * `.hamilton-compare-page__table-wrapper`, with the row-label column pinned via
 * `position: sticky; left: 0` (see the component stylesheet) so a buyer scrolling sideways never
 * loses track of which spec they're looking at.
 *
 * NEEDS VERIFICATION: `configurable` and `productTypes` are not present in any of the OCC field
 * lists behind the `LIST`/`DETAILS`/`ATTRIBUTES`/`PRICE`/`VARIANTS` scopes this page already
 * requests (checked against `defaultOccProductConfig` in `@spartacus/core`) - they may only be
 * populated by the backend's `DEFAULT` product field-set level, which isn't confirmed reachable
 * from any scope combination available here. Both degrade to the same dash placeholder as any
 * other missing field rather than erroring, so this is a data-completeness gap to flag for
 * backend/PO confirmation, not a UI bug.
 */
@Component({
  selector: 'hamilton-compare-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MediaModule, AddToCartModule, QuoteRequestButtonModule],
  templateUrl: './hamilton-compare-page.component.html',
  styleUrls: ['./hamilton-compare-page.component.scss'],
})
export class HamiltonComparePageComponent {
  readonly NO_VALUE_PLACEHOLDER = NO_VALUE_PLACEHOLDER;

  products$: Observable<Product[]>;

  protected expandedClassifications = new Set<string>();

  /**
   * The fixed, always-visible spec rows above the expandable classification groups - one row per
   * Product field explicitly in scope for this comparison. `code`/`price`/`images` are already
   * shown in the header row rather than duplicated here.
   */
  protected readonly coreSpecRows: Array<{ label: string; value: (product: Product) => string }> = [
    // TODO i18n (all labels below)
    { label: 'Name', value: (product) => product.name || NO_VALUE_PLACEHOLDER },
    { label: 'Manufacturer', value: (product) => product.manufacturer || NO_VALUE_PLACEHOLDER },
    { label: 'Categories', value: (product) => this.formatCategories(product) },
    { label: 'Product Type', value: (product) => product.productTypes || NO_VALUE_PLACEHOLDER },
    { label: 'Configurable', value: (product) => this.formatBoolean(product.configurable) },
    { label: 'Multidimensional', value: (product) => this.formatBoolean(product.multidimensional) },
    { label: 'Purchasable', value: (product) => this.formatBoolean(product.purchasable) },
    { label: 'Available for Pickup', value: (product) => this.formatBoolean(product.availableForPickup) },
    { label: 'Summary', value: (product) => product.summary || NO_VALUE_PLACEHOLDER },
    { label: 'Description', value: (product) => product.description || NO_VALUE_PLACEHOLDER },
  ];

  constructor(
    protected compareService: HamiltonCompareService,
    protected productService: ProductService,
    protected activeCartFacade: ActiveCartFacade
  ) {
    this.products$ = this.compareService.getCompareList$().pipe(
      switchMap((codes) =>
        codes.length
          ? combineLatest(
              codes.map((code) =>
                this.productService.get(code, [ProductScope.DETAILS, ProductScope.ATTRIBUTES, ProductScope.PRICE])
              )
            )
          : of([])
      ),
      map((products) => products.filter((product): product is Product => !!product))
    );
  }

  onRemove(code: string | undefined): void {
    if (code) {
      this.compareService.removeFromCompareList(code);
    }
  }

  onRequestQuote(product: Product): void {
    if (product.code) {
      this.activeCartFacade.addEntry(product.code, 1);
    }
  }

  isClassificationExpanded(classificationName: string): boolean {
    return this.expandedClassifications.has(classificationName);
  }

  toggleClassification(classificationName: string): void {
    if (this.expandedClassifications.has(classificationName)) {
      this.expandedClassifications.delete(classificationName);
    } else {
      this.expandedClassifications.add(classificationName);
    }
  }

  /**
   * Flattens the fixed `coreSpecRows` and every classification group (expanded ones only, for
   * their feature rows - collapsed groups still render their toggle row) into one ordered list
   * for a single `<table>`, so alternating-row striping (`isAltRow`) counts continuously down the
   * whole page instead of resetting at each classification group boundary.
   */
  buildTableRows(products: Product[]): HamiltonCompareTableRow[] {
    const rows: HamiltonCompareTableRow[] = [];
    let dataRowCount = 0;

    for (const specRow of this.coreSpecRows) {
      rows.push({
        type: 'data',
        label: specRow.label,
        cells: products.map((product) => specRow.value(product)),
        isAltRow: dataRowCount % 2 === 1,
      });
      dataRowCount++;
    }

    for (const group of this.specGroups(products)) {
      rows.push({ type: 'group-header', classificationName: group.classificationName });

      if (this.isClassificationExpanded(group.classificationName)) {
        for (const row of group.rows) {
          rows.push({
            type: 'data',
            label: row.featureName,
            cells: products.map((product) => row.valuesByCode[product.code ?? ''] ?? NO_VALUE_PLACEHOLDER),
            isAltRow: dataRowCount % 2 === 1,
          });
          dataRowCount++;
        }
      }
    }

    return rows;
  }

  // US_119 - computes the union of classification/feature names across ALL compared products (not
  // just the first product's own attribute set), so every row is aligned across every column and
  // a product missing a classification/feature entirely still gets a placeholder cell rather than
  // shifting or dropping that row for the other columns.
  specGroups(products: Product[]): HamiltonCompareSpecGroup[] {
    const groups: HamiltonCompareSpecGroup[] = [];
    const groupIndexByName = new Map<string, number>();
    const rowIndexByKey = new Map<string, number>();

    for (const product of products) {
      for (const classification of product.classifications ?? []) {
        const classificationName = classification.name ?? '';
        let groupIndex = groupIndexByName.get(classificationName);
        if (groupIndex === undefined) {
          groupIndex = groups.length;
          groupIndexByName.set(classificationName, groupIndex);
          groups.push({ classificationName, rows: [] });
        }
        const group = groups[groupIndex];

        for (const feature of classification.features ?? []) {
          const featureName = feature.name ?? '';
          const rowKey = `${classificationName}::${featureName}`;
          let rowIndex = rowIndexByKey.get(rowKey);
          if (rowIndex === undefined) {
            rowIndex = group.rows.length;
            rowIndexByKey.set(rowKey, rowIndex);
            group.rows.push({ featureName, valuesByCode: {} });
          }
        }
      }
    }

    // Second pass: now that every row exists, fill in each product's value (or the dash
    // placeholder) for every row - including rows sourced from a *different* product's
    // classification set.
    for (const group of groups) {
      for (const row of group.rows) {
        for (const product of products) {
          const code = product.code ?? '';
          row.valuesByCode[code] = this.findFeatureValue(product, group.classificationName, row.featureName);
        }
      }
    }

    return groups;
  }

  protected findFeatureValue(product: Product, classificationName: string, featureName: string): string {
    const classification = (product.classifications ?? []).find((c) => (c.name ?? '') === classificationName);
    const feature = classification?.features?.find((f) => (f.name ?? '') === featureName);
    const values = (feature?.featureValues ?? [])
      .map((featureValue) => featureValue.value)
      .filter((value): value is string => !!value)
      .join(', ');
    return values.length > 0 ? values : NO_VALUE_PLACEHOLDER;
  }

  protected formatCategories(product: Product): string {
    const names = (product.categories ?? [])
      .map((category) => category.name)
      .filter((name): name is string => !!name);
    return names.length > 0 ? names.join(', ') : NO_VALUE_PLACEHOLDER;
  }

  protected formatBoolean(value: boolean | undefined): string {
    return value === undefined ? NO_VALUE_PLACEHOLDER : value ? 'Yes' : 'No';
  }
}
