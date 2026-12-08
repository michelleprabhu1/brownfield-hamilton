import { AsyncPipe, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  inject,
} from '@angular/core';
import { I18nModule } from '@spartacus/core';
import {
  BREAKPOINT,
  BreakpointService,
  NavigationNode,
} from '@spartacus/storefront';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Hamilton NavigationUI - Three-Level Mega Menu
 * 
 * Level 1: Top-level menu buttons/links
 * Level 2: Single-column mega menu shown on Level 1 hover
 * Level 3: Right-side submenu shown on Level 2 hover
 * 
 * Uses NavigationService navigation nodes with clear depth-based rendering.
 */
@Component({
  selector: 'cx-navigation-ui',
  standalone: true,
  imports: [NgIf, NgFor, NgTemplateOutlet, AsyncPipe, I18nModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navigation-ui.component.new.html',
  styleUrls: ['./navigation-ui.component.new.scss'],
})
export class HamiltonNavigationUiComponent implements OnInit {
  @Input() node: NavigationNode | null = null;
  @Input() navAriaLabel: string | null | undefined;
  @Input() wrapAfter = 0;
  @Input() resetMenuOnClose = false;

  // Observable to track if a level 1 menu is open
  isLevel1Open = new BehaviorSubject<boolean>(false);
  isDesktop$: Observable<boolean>;

  private breakpointService = inject(BreakpointService);

  constructor() {
    this.isDesktop$ = this.breakpointService.isUp(BREAKPOINT.lg);
  }

  ngOnInit(): void {
    // Initialize if needed
  }

  /**
   * Handle mouse enter on Level 1 item
   */
  onLevel1Hover(event: MouseEvent, node: NavigationNode): void {
    this.isLevel1Open.next(true);
  }

  /**
   * Handle mouse leave on Level 1 item
   */
  onLevel1Leave(event: MouseEvent): void {
    this.isLevel1Open.next(false);
  }

  /**
   * Toggle Level 1 menu (for click)
   */
  toggleLevel1(node: NavigationNode): void {
    this.isLevel1Open.next(!this.isLevel1Open.value);
  }

  /**
   * Handle mouse enter on Level 2 item (show Level 3)
   */
  onLevel2Hover(event: MouseEvent, node: NavigationNode): void {
    // Level 3 visibility is handled by CSS :hover pseudo-class
    // This method can be extended for any additional logic
  }

  /**
   * Handle mouse leave on Level 2 item (hide Level 3)
   */
  onLevel2Leave(event: MouseEvent): void {
    // Level 3 visibility is handled by CSS :hover pseudo-class
    // This method can be extended for any additional logic
  }

  /**
   * Handle mega menu hover enter
   */
  onMegaMenuHoverEnter(event: MouseEvent): void {
    // Keep menu open while hovering
  }

  /**
   * Handle mega menu hover leave
   */
  onMegaMenuHoverLeave(event: MouseEvent): void {
    // Close menu when leaving
    this.isLevel1Open.next(false);
  }
}
