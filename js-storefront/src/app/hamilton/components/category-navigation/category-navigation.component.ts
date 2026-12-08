import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CmsNavigationComponent, I18nModule } from '@spartacus/core';
import { CmsComponentData, NavigationNode, NavigationService } from '@spartacus/storefront';
import { HamiltonNavigationUiComponent } from './navigation-ui.component';

/**
 * Hamilton CategoryNavigation Override
 *
 * Replaces Spartacus CategoryNavigationComponent, reusing the same
 * CmsComponentData<CmsNavigationComponent> + NavigationService plumbing so lazy
 * category-tree loading behaves exactly as the default Spartacus implementation.
 * Renders via HamiltonNavigationUiComponent (our `cx-navigation-ui` override)
 * instead of Spartacus's NavigationModule, so that stays the single customization
 * point for menu markup/behavior going forward.
 */
@Component({
  selector: 'cx-category-navigation',
  standalone: true,
  imports: [CommonModule, HamiltonNavigationUiComponent, I18nModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-navigation.component.html',
  styleUrls: ['./category-navigation.component.scss'],
})
export class HamiltonCategoryNavigationComponent {
  node$: Observable<NavigationNode>;
  data$: Observable<CmsNavigationComponent>;

  constructor(
    protected componentData: CmsComponentData<CmsNavigationComponent>,
    protected service: NavigationService
  ) {
    this.node$ = this.service.getNavigationNode(this.componentData.data$);
    this.data$ = this.componentData.data$;
  }
}
