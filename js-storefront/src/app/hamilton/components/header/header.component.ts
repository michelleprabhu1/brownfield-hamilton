import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { HamiltonCategoryNavigationComponent } from '../category-navigation/category-navigation.component';
import { MegaMenuService } from '../category-navigation/mega-menu.service';

/**
 * Hamilton Header Component
 *
 * Main header with:
 * - Logo/brand
 * - Mega menu navigation (desktop: hover panels, mobile: hamburger drill-down)
 * - Utilities row: Search, Account, Cart (count), Quote Requests (count)
 * - Sticky positioning
 * - Responsive: hamburger on mobile, inline on desktop
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, HamiltonCategoryNavigationComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  cartCount$: Observable<number>;
  quoteCount$: Observable<number>;
  utilities$ = this.megaMenuService.getUtilities();
  isMenuOpen = false;

  constructor(private megaMenuService: MegaMenuService) {
    this.cartCount$ = this.megaMenuService.getCartCount();
    this.quoteCount$ = this.megaMenuService.getQuoteCount();
  }

  ngOnInit(): void {
    // Initialization logic can be added here
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }
}
