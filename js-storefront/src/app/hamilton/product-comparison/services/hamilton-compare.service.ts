import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Product Comparison EPIC (US_118/US_119/US_120/US_121) - "As a buyer, I want to select
 * multiple products and compare them side by side, with aligned specifications and a
 * context-aware purchase action per product, and to be able to manage which products are
 * currently in my comparison."
 *
 * This service owns the *client-side* "which products are currently selected for comparison"
 * state (US_121's add/remove/manage surface). It is deliberately a plain, unauthenticated,
 * browser-local list - NOT a server-persisted OCC concept (unlike e.g. the OOTB wish list,
 * which is a real Cart with type=WISH_LIST). Rationale: none of US_118-121's Acceptance
 * Criteria describe the comparison list surviving a device change or being visible to CS
 * agents/other channels, so introducing new backend state (a new Cart type, or a new
 * customer-scoped OCC endpoint) would be pure speculative scope - see this feature's
 * OOTB-COVERAGE-NOTES.md for the full read of the story text on this point. If a future story
 * requires cross-device persistence, this is the seam to swap for an OCC-backed facade -
 * callers only depend on this service's public add/remove/clear/isInCompareList/getCompareList$
 * API, not on how/where the list is stored.
 *
 * Persisted to `localStorage` (not a NgRx/State-module-backed store) purely so a buyer's
 * in-progress comparison survives a page refresh within the same browser - matching the
 * "no backend persistence" decision above while still avoiding the worse UX of silently
 * dropping their selection on every reload. Registered `providedIn: 'root'` (house convention -
 * see hamilton-account-payment-type.service.ts) so every PLP/SLP tile, the floating compare
 * bar, and the compare page itself share exactly one instance/localStorage-backed list.
 *
 * NEEDS VERIFICATION: MAX_COMPARE_ITEMS=4 is a reasonable, commonly-used default for
 * side-by-side product comparison UIs (matches most retail comparison UX patterns) but is not
 * itself specified anywhere in US_118-121's Acceptance Criteria text - the story only says
 * "select multiple products" with no explicit cap. Flagging for PO confirmation rather than
 * silently picking a number with no visible rationale.
 */
@Injectable({ providedIn: 'root' })
export class HamiltonCompareService {
  static readonly MAX_COMPARE_ITEMS = 4;

  protected static readonly STORAGE_KEY = 'hamilton_compare_product_codes';

  protected compareListSubject: BehaviorSubject<string[]> = new BehaviorSubject<string[]>(
    this.readFromStorage()
  );

  /**
   * US_121 - observable list of product codes currently selected for comparison, for the
   * floating compare bar / PLP tile checkboxes / compare page to subscribe to.
   */
  getCompareList$(): Observable<string[]> {
    return this.compareListSubject.asObservable();
  }

  getCompareList(): string[] {
    return this.compareListSubject.getValue();
  }

  isInCompareList(productCode: string): boolean {
    return this.compareListSubject.getValue().includes(productCode);
  }

  isCompareListFull(): boolean {
    return this.compareListSubject.getValue().length >= HamiltonCompareService.MAX_COMPARE_ITEMS;
  }

  /**
   * US_121 - "add a product to my comparison". No-ops (rather than throwing) if the product is
   * already present or the list is already at MAX_COMPARE_ITEMS, so callers (e.g. a PLP tile
   * checkbox handler) can call this unconditionally without pre-checking state themselves.
   * Returns whether the add actually happened, so callers can surface a "comparison is full"
   * message to the buyer when it returns false.
   */
  addToCompareList(productCode: string): boolean {
    if (!productCode) {
      return false;
    }
    const current = this.compareListSubject.getValue();
    if (current.includes(productCode) || current.length >= HamiltonCompareService.MAX_COMPARE_ITEMS) {
      return false;
    }
    this.updateList([...current, productCode]);
    return true;
  }

  /**
   * US_121 - "remove a product from my comparison" (both the PLP tile's checkbox being
   * unticked, and the compare bar/compare page's per-item close control).
   */
  removeFromCompareList(productCode: string): void {
    const current = this.compareListSubject.getValue();
    if (!current.includes(productCode)) {
      return;
    }
    this.updateList(current.filter((code) => code !== productCode));
  }

  toggleCompareListItem(productCode: string): boolean {
    return this.isInCompareList(productCode)
      ? (this.removeFromCompareList(productCode), false)
      : this.addToCompareList(productCode);
  }

  /**
   * US_121 - the compare bar's/compare page's "close" control that dismisses the entire
   * in-progress comparison, not just one item.
   */
  clearCompareList(): void {
    this.updateList([]);
  }

  protected updateList(codes: string[]): void {
    this.compareListSubject.next(codes);
    this.writeToStorage(codes);
  }

  protected readFromStorage(): string[] {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(HamiltonCompareService.STORAGE_KEY) : null;
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((code) => typeof code === 'string') : [];
    } catch {
      // Malformed/inaccessible localStorage (e.g. private-browsing quota, corrupted JSON) should
      // degrade to an empty comparison list, not break the storefront.
      return [];
    }
  }

  protected writeToStorage(codes: string[]): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(HamiltonCompareService.STORAGE_KEY, JSON.stringify(codes));
      }
    } catch {
      // Best-effort persistence only - a full/blocked localStorage should not break in-memory
      // comparison state for the current page session.
    }
  }
}
