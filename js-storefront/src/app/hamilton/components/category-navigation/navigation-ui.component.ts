import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { GenericLinkComponent, NavigationNode } from '@spartacus/storefront';
import { PromoCard } from './mega-menu.config';
import { MegaMenuService } from './mega-menu.service';

/**
 * Hamilton NavigationUI - Three-Level Mega Menu
 *
 * Level 1: Top-level menu buttons/links (always visible)
 * Level 2: Full-width mega menu panel shown on Level 1 hover (or click / keyboard)
 * Level 3: Shown in the area to the right of Level 2, on Level 2 hover
 * Banner:  Last column of the panel, promo cards from MegaMenuService
 *
 * Hover visibility is driven by CSS; `openIndex` only tracks the
 * click/keyboard-opened Level 1 item (touch devices, a11y).
 */
@Component({
  selector: 'cx-navigation-ui',
  standalone: true,
  imports: [NgIf, NgFor, GenericLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navigation-ui.component.html',
  styleUrls: ['./navigation-ui.component.scss'],
})
export class HamiltonNavigationUiComponent {
  @Input() node: NavigationNode | null = null;
  @Input() navAriaLabel: string | null | undefined;
  @Input() wrapAfter = 0;
  @Input() resetMenuOnClose = false;

  /** Index of the Level 1 item opened via click/keyboard, if any */
  openIndex: number | null = null;

  /** Index of the active Level 2 item (its Level 3 is shown) in the open panel */
  activeLevel2: number | null = null;

  /**
   * Set after a link click: links navigate in-app (no reload), so the
   * pointer is still over the panel; keep it closed until the pointer
   * leaves the Level 1 item
   */
  hoverSuppressed = false;

  private megaMenuService = inject(MegaMenuService);
  private promoCache = new Map<string, PromoCard[]>();

  /**
   * Promo banner cards for a Level 1 item (cached per title + position)
   */
  getPromos(node: NavigationNode, index: number): PromoCard[] {
    const key = `${index}:${node.title ?? ''}`;
    if (!this.promoCache.has(key)) {
      this.promoCache.set(key, this.megaMenuService.getPromosFor(node.title, index));
    }
    return this.promoCache.get(key)!;
  }

  /**
   * Hide a banner image that fails to load, leaving the text card
   */
  onPromoImageError(event: Event): void {
    (event.target as HTMLElement).style.display = 'none';
  }

  /**
   * Map a node's `target` (string | boolean) to an anchor target,
   * as Spartacus' NavigationUIComponent does
   */
  getTarget(node: NavigationNode): string | null {
    return node.target === true || node.target === 'true' ? '_blank' : null;
  }

  hasChildren(node: NavigationNode | undefined): boolean {
    return !!node?.children?.length;
  }

  /**
   * Level 1 opened (hover/click): make its first Level 2 item with
   * children the default active one, so its Level 3 is shown
   */
  onLevel1Enter(node: NavigationNode): void {
    const index = node.children?.findIndex((child) => this.hasChildren(child)) ?? -1;
    this.activeLevel2 = index >= 0 ? index : null;
  }

  /**
   * Level 2 hover: switch the active item. Items without children keep
   * the previous one active, so the Level 3 area never goes blank.
   */
  onLevel2Enter(node: NavigationNode, index: number): void {
    if (this.hasChildren(node)) {
      this.activeLevel2 = index;
    }
  }

  /**
   * Toggle a Level 1 menu (click / Enter / Space)
   */
  toggleLevel1(index: number, node: NavigationNode): void {
    this.openIndex = this.openIndex === index ? null : index;
    if (this.openIndex === index) {
      this.onLevel1Enter(node);
    }
  }

  /**
   * Close the click-opened menu when the pointer leaves its Level 1 item
   */
  onLevel1Leave(index: number): void {
    this.hoverSuppressed = false;
    if (this.openIndex === index) {
      this.openIndex = null;
    }
  }

  /**
   * Link clicked (cx-generic-link routes in-app): close the menu and
   * drop focus so :focus-within styles don't keep the panel open
   */
  onLinkClick(): void {
    this.close();
    this.hoverSuppressed = true;
    (document.activeElement as HTMLElement | null)?.blur();
  }

  /**
   * Close any open menu (Escape key)
   */
  close(): void {
    this.openIndex = null;
  }
}
