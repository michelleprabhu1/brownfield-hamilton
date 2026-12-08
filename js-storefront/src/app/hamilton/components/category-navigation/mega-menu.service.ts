import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  HAMILTON_MEGA_MENU_CONFIG,
  MegaMenuConfig,
  NavNode,
  PromoCard,
} from './mega-menu.config';

/**
 * Hamilton Mega Menu Service
 *
 * Provides the navigation configuration for the B2B mega menu.
 * Currently returns the hardcoded config; can be extended to load from CMS via NavigationService.
 */
@Injectable({
  providedIn: 'root',
})
export class MegaMenuService {
  constructor() {}

  /**
   * Get the full mega menu configuration
   * Can be extended to load from Spartacus NavigationService if needed
   */
  getMegaMenuConfig(): Observable<MegaMenuConfig> {
    return of(HAMILTON_MEGA_MENU_CONFIG);
  }

  /**
   * Get only the top-level navigation items
   */
  getTopLevelItems(): Observable<NavNode[]> {
    return of(HAMILTON_MEGA_MENU_CONFIG.topLevel);
  }

  /**
   * Get promo banner cards for a top-level item from the hardcoded config.
   * Matched by label/title (case-insensitive); when the CMS title matches no
   * label, falls back to the item's position in the menu (`index`).
   * Returns an empty array when none are configured.
   */
  getPromosFor(title: string | undefined, index?: number): PromoCard[] {
    const items = HAMILTON_MEGA_MENU_CONFIG.topLevel;
    const key = title?.trim().toLowerCase();
    const byTitle = key ? items.find((item) => item.label.trim().toLowerCase() === key) : undefined;
    const item = byTitle ?? (index !== undefined ? items[index] : undefined);
    return item?.promo ?? [];
  }

  /**
   * Get utilities configuration (Search, Account, Cart, Quote)
   */
  getUtilities(): Observable<MegaMenuConfig['utilities']> {
    return of(HAMILTON_MEGA_MENU_CONFIG.utilities);
  }

  /**
   * Get announcement banner config
   */
  getAnnouncement(): Observable<MegaMenuConfig['announcement'] | undefined> {
    return of(HAMILTON_MEGA_MENU_CONFIG.announcement);
  }

  /**
   * Mock cart count (integrate with Spartacus CartService later)
   */
  getCartCount(): Observable<number> {
    return of(0); // TODO: integrate with CartService
  }

  /**
   * Mock quote request count (integrate with custom service later)
   */
  getQuoteCount(): Observable<number> {
    return of(0); // TODO: integrate with QuoteRequestService
  }
}
