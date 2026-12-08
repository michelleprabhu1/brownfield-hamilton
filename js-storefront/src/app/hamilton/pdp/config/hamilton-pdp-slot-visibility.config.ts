import { BREAKPOINT } from '@spartacus/storefront';

/**
 * Breakpoint visibility rule for one CMS content slot. Both bounds are inclusive of the named
 * breakpoint itself - `{ hideBelow: BREAKPOINT.md }` keeps the slot visible starting at `md` and
 * hides it at `xs`/`sm`; `{ hideAbove: BREAKPOINT.md }` keeps it visible through `md` and hides it
 * at `lg`/`xl`. Combine both to show a slot only in a middle range of breakpoints.
 */
export interface HamiltonSlotVisibilityRule {
  hideBelow?: BREAKPOINT;
  hideAbove?: BREAKPOINT;
}

/**
 * Per-page-template, per-slot breakpoint visibility configuration, consumed by
 * `HamiltonPdpSlotVisibilityLayoutHandler` (`../layout/hamilton-pdp-slot-visibility.layout-handler.ts`).
 *
 * This is the file to edit to change which slots are hidden at which breakpoints - no handler or
 * component code needs to change. A slot with no entry here (or a page template with no key here
 * at all) is always visible, at every breakpoint, exactly as Spartacus would render it by default.
 *
 * Keyed by CMS page template uid (matching `LayoutConfig.layoutSlots`'s own keys, e.g.
 * `ProductDetailsPageTemplate`), then by CMS slot position (matching the slot names in
 * `hamilton-pdp-layout-config.ts`'s `slots` array / the backend's actual CMS content slots).
 *
 * Example already configured: `UpSelling` is hidden below `md`, on the assumption
 * `HamiltonProductClassificationComponent` (currently mapped onto the OOTB `ProductReferencesComponent`
 * componentType, wherever the backend's CMS content places an instance of it - typically the
 * `UpSelling` slot - see `../config/hamilton-pdp-cms-config.ts`) is a dense two-column spec sheet
 * that needs at least tablet width to read well. This is a starting default to demonstrate the
 * mechanism against a real, always-present OOTB slot name, not a fixed requirement - add, change,
 * or remove entries here freely, for any slot on any page template.
 */
export const hamiltonPdpSlotVisibilityConfig: {
  [pageTemplate: string]: { [slotPosition: string]: HamiltonSlotVisibilityRule };
} = {
  ProductDetailsPageTemplate: {
    UpSelling: { hideBelow: BREAKPOINT.md },
    Tabs: { hideAbove: BREAKPOINT.md },
    CrossSelling: { hideAbove: BREAKPOINT.md }
  },
};
