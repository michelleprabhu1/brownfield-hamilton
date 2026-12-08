import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HamiltonCategoryNavigationComponent } from './category-navigation.component';
import { HamiltonNavigationUiComponent } from './navigation-ui.component';

/**
 * Hamilton CategoryNavigation Module
 *
 * Exports the custom HamiltonCategoryNavigationComponent and its
 * HamiltonNavigationUiComponent, which override Spartacus's
 * CategoryNavigationComponent and NavigationUIComponent while keeping their
 * functionality (lazy category tree loading, flyout, keyboard/ARIA navigation)
 * unchanged.
 */
@NgModule({
  imports: [CommonModule, HamiltonCategoryNavigationComponent, HamiltonNavigationUiComponent],
  exports: [HamiltonCategoryNavigationComponent, HamiltonNavigationUiComponent],
})
export class HamiltonCategoryNavigationModule {}
