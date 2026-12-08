import { Injectable } from '@angular/core';
import { BREAKPOINT, PageLayoutHandler } from '@spartacus/storefront';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  HamiltonSlotVisibilityRule,
  hamiltonPdpSlotVisibilityConfig,
} from '../config/hamilton-pdp-slot-visibility.config';

/** Ascending order, matching the `BREAKPOINT` enum's own declared member order. */
const BREAKPOINT_ORDER: BREAKPOINT[] = [
  BREAKPOINT.xs,
  BREAKPOINT.sm,
  BREAKPOINT.md,
  BREAKPOINT.lg,
  BREAKPOINT.xl,
];

/**
 * Spartacus `PageLayoutHandler` - a `PAGE_LAYOUT_HANDLER`-registered (multi-provider) handler that
 * `PageLayoutService.getSlots()` runs, in order, on every resolved CMS slot list, for every page
 * template, on every breakpoint change (see `getSlots()`/`resolveSlots()` in
 * `node_modules/@spartacus/storefront/fesm2022/spartacus-storefront.mjs`). This is the extension
 * point Spartacus itself provides for "which slots render, based on runtime conditions" -
 * `BreakpointService`-driven visibility specifically, in this case.
 *
 * This runs AFTER `PageLayoutService.resolveSlots()` has already applied the declarative
 * `LayoutConfig.layoutSlots[pageTemplate].slots` / breakpoint-keyed (`xs`/`sm`/`md`/`lg`/`xl`)
 * arrays (see `hamilton-pdp-layout-config.ts`) - that OOTB mechanism only lets you pick a
 * different static slot order/subset per breakpoint (and only among slots the CMS page actually
 * has content for); this handler adds a second, purely config-driven layer on top
 * (`hamiltonPdpSlotVisibilityConfig` - edit THAT file, not this one, to change which slots are
 * hidden at which breakpoints) so any slot's visibility can be toggled without maintaining a
 * separate full slot array per breakpoint combination.
 *
 * Every registered `PageLayoutHandler` runs for EVERY page template's slot resolution, not just
 * PDP's - `pageTemplate` is looked up in `hamiltonPdpSlotVisibilityConfig` so this is a no-op
 * (returns `slots` completely unchanged) for any template with no matching config entry.
 */
@Injectable()
export class HamiltonPdpSlotVisibilityLayoutHandler implements PageLayoutHandler {
  handle(
    slots: Observable<string[]>,
    pageTemplate?: string,
    _section?: string,
    breakpoint?: BREAKPOINT
  ): Observable<string[]> {
    const templateConfig = pageTemplate ? hamiltonPdpSlotVisibilityConfig[pageTemplate] : undefined;

    if (!templateConfig || !breakpoint) {
      return slots;
    }

    return slots.pipe(
      map((slotPositions) =>
        slotPositions.filter((slotPosition) => this.isVisible(templateConfig[slotPosition], breakpoint))
      )
    );
  }

  protected isVisible(rule: HamiltonSlotVisibilityRule | undefined, breakpoint: BREAKPOINT): boolean {
    if (!rule) {
      return true;
    }

    const currentIndex = BREAKPOINT_ORDER.indexOf(breakpoint);

    if (rule.hideBelow && currentIndex < BREAKPOINT_ORDER.indexOf(rule.hideBelow)) {
      return false;
    }
    if (rule.hideAbove && currentIndex > BREAKPOINT_ORDER.indexOf(rule.hideAbove)) {
      return false;
    }
    return true;
  }
}
