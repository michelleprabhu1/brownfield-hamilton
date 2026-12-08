import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
  CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { RoutingService } from '@spartacus/core';
import {
  MediaModule,
  SearchBoxComponentService,
  SearchBoxConfig,
  SearchResults,
} from '@spartacus/storefront';

/**
 * Default SearchBox configuration, mirrored from Spartacus's own
 * DEFAULT_SEARCH_BOX_CONFIG (not publicly exported by @spartacus/storefront).
 */
const DEFAULT_SEARCH_BOX_CONFIG: SearchBoxConfig = {
  minCharactersBeforeRequest: 1,
  displayProducts: true,
  displaySuggestions: true,
  maxProducts: 5,
  maxSuggestions: 5,
  displayProductImages: true,
  recentSearches: false,
  maxRecentSearches: 5,
  trendingSearches: false,
  maxTrendingSearches: 5,
};

/**
 * Custom Collapsible SearchBox Component
 *
 * A standalone collapsible search component that provides:
 * - Icon-only search button by default
 * - Expands to show full search interface on click
 * - Collapses on outside click
 * - Custom placeholder: "I am looking for..."
 * - Live suggestions + product results as the user types, backed by
 *   Spartacus's own SearchBoxComponentService (same data source/behavior
 *   as the default cx-searchbox component)
 *
 * Note: This component replaces the default Spartacus SearchBoxComponent
 * via CMS component mapping, providing a simplified but complete search UI.
 */
@Component({
  selector: 'cx-search-box',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MediaModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './search-box.component.html',
  styleUrls: ['./search-box.component.scss'],
})
export class HamiltonSearchBoxComponent implements OnInit, OnDestroy {
  @ViewChild('searchContainer', { static: false }) searchContainer: ElementRef | undefined;

  isSearchOpen = false;
  searchQuery = '';
  placeholder = 'I am looking for...';

  readonly config: SearchBoxConfig = DEFAULT_SEARCH_BOX_CONFIG;
  results$: Observable<SearchResults>;

  private destroy$ = new Subject<void>();

  constructor(
    private cdr: ChangeDetectorRef,
    private routingService: RoutingService,
    private searchBoxComponentService: SearchBoxComponentService
  ) {
    this.results$ = this.searchBoxComponentService.getResults(this.config);
  }

  ngOnInit(): void {
    // Component initialization
  }

  ngOnDestroy(): void {
    this.searchBoxComponentService.clearResults();
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Toggle search box visibility on icon click
   */
  toggleSearch(event: Event): void {
    event.stopPropagation();
    this.isSearchOpen = !this.isSearchOpen;

    // Auto-focus the input when search opens
    if (this.isSearchOpen) {
      setTimeout(() => {
        const input = this.searchContainer?.nativeElement?.querySelector('input');
        if (input) {
          input.focus();
        }
      }, 100);
    }

    this.cdr.detectChanges();
  }

  /**
   * Close search on outside click
   * Using HostListener to detect clicks outside the component
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isSearchOpen && this.searchContainer) {
      const isClickInside = this.searchContainer.nativeElement.contains(event.target);
      if (!isClickInside) {
        this.isSearchOpen = false;
        this.cdr.detectChanges();
      }
    }
  }

  /**
   * Escape key handling - close if input is empty
   */
  onKeyDown(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key === 'Escape') {
      if (!this.searchQuery.trim()) {
        this.isSearchOpen = false;
        this.cdr.detectChanges();
      } else {
        // If there's text, just blur the input but keep search open
        (keyboardEvent.target as HTMLInputElement).blur();
      }
    }
  }

  /**
   * Allow clicking inside the search box without closing it
   */
  onSearchContainerClick(event: Event): void {
    event.stopPropagation();
  }

  /**
   * Keep search open while user is typing and trigger a live
   * suggestions/products lookup, matching the default cx-searchbox behavior.
   */
  onSearchInput(event: Event): void {
    this.isSearchOpen = true;
    this.searchBoxComponentService.search(this.searchQuery, this.config);
    this.cdr.detectChanges();
  }

  /**
   * Handle search submission
   */
  handleSearch(): void {
    if (this.searchQuery.trim()) {
      this.routingService.go({
        cxRoute: 'search',
        params: { query: this.searchQuery.trim() },
      });
      this.isSearchOpen = false;
      this.searchQuery = '';
      this.searchBoxComponentService.clearResults();
    }
    this.cdr.detectChanges();
  }

  /**
   * Navigate to the search results page for a clicked suggestion
   */
  selectSuggestion(suggestion: string): void {
    this.searchQuery = suggestion;
    this.handleSearch();
  }

  /**
   * Navigate to a product's PDP for a clicked product result
   */
  selectProduct(product: any): void {
    this.routingService.go({
      cxRoute: 'product',
      params: product,
    });
    this.isSearchOpen = false;
    this.searchQuery = '';
    this.searchBoxComponentService.clearResults();
    this.cdr.detectChanges();
  }

  /**
   * Clear search input
   */
  resetSearch(): void {
    this.searchQuery = '';
    this.searchBoxComponentService.clearResults();
    this.cdr.detectChanges();
  }

  /**
   * Close search when user leaves the input
   */
  onInputBlur(): void {
    // Delay closing to allow click events on search results to fire
    setTimeout(() => {
      if (!this.searchQuery.trim()) {
        this.isSearchOpen = false;
        this.cdr.detectChanges();
      }
    }, 200);
  }
}

