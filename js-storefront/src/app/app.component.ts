import { Component, HostListener, OnInit, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BaseStorefrontModule } from '@spartacus/storefront';
import { HamiltonCompareBarComponent } from './hamilton/product-comparison/components/compare-bar/hamilton-compare-bar.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: true,
  // Product Comparison EPIC (US_121) - HamiltonCompareBarComponent added as a sibling of
  // <cx-storefront> (see app.component.html); see that component's class comment for why it is
  // composed here rather than via a CMS slot or cx outlet.
  imports: [BaseStorefrontModule, HamiltonCompareBarComponent],
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'hamilton-storefront';
  private previousScrollY = 0;
  private headerElement: HTMLElement | null = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      console.log('⚠️ SSR environment detected - skipping header scroll logic');
      return;
    }

    console.log('🔍 Looking for cx-header element...');
    
    // Retry mechanism to find the element as it might be loaded lazily
    this.waitForHeaderElement();
  }

  private waitForHeaderElement(attempt: number = 0): void {
    // Try to find the element
    this.headerElement = document.querySelector('cx-header') || 
                        document.querySelector('#cx-header') || 
                        document.querySelector('[id="cx-header"]') as HTMLElement;
    
    if (this.headerElement) {
      console.log('✅ cx-header element found on attempt', attempt, ':', this.headerElement);
      this.setupHeaderStyles();
    } else if (attempt < 10) {
      // Retry up to 10 times with increasing delays
      const delay = 100 * (attempt + 1); // 100ms, 200ms, 300ms, etc.
      console.log(`⏳ Attempt ${attempt + 1}: Retrying in ${delay}ms...`);
      setTimeout(() => this.waitForHeaderElement(attempt + 1), delay);
    } else {
      console.warn('⚠️ cx-header element not found after 10 attempts. Using MutationObserver...');
      this.observeHeaderElement();
    }
  }

  private observeHeaderElement(): void {
    // Use MutationObserver to watch for when the element appears
    const observer = new MutationObserver(() => {
      this.headerElement = document.querySelector('cx-header') || 
                          document.querySelector('#cx-header') || 
                          document.querySelector('[id="cx-header"]') as HTMLElement;
      
      if (this.headerElement) {
        console.log('✅ cx-header element found via MutationObserver:', this.headerElement);
        this.setupHeaderStyles();
        observer.disconnect(); // Stop observing once found
      }
    });

    // Observe the document body for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    console.log('👁️ MutationObserver watching for cx-header element...');
  }

  private setupHeaderStyles(): void {
    if (!this.headerElement) return;

    console.log('🎨 Setting up header styles');
    
    // Ensure header can be transformed
    if (this.headerElement.style.position !== 'fixed' && this.headerElement.style.position !== 'sticky') {
      this.headerElement.style.position = 'sticky';
    }

    this.headerElement.style.top = '0';
    this.headerElement.style.zIndex = '1020';
    this.headerElement.style.transform = 'translateY(0)';
    this.headerElement.style.transition = 'transform 0.3s ease-in-out';
    this.headerElement.style.willChange = 'transform';
    this.headerElement.style.width = '100%';
    this.headerElement.style.boxShadow = 'rgb(4 4 4 / 73%) 0px 4px 10px';
    
    console.log('✅ Header styles applied');
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.isBrowser) {
      return;
    }

    // If header element not found, try to find it again
    if (!this.headerElement) {
      this.headerElement = document.querySelector('cx-header') || 
                          document.querySelector('#cx-header') || 
                          document.querySelector('[id="cx-header"]') as HTMLElement;
      
      if (!this.headerElement) {
        return; // Still not found, skip
      }

      // Found it! Apply styles
      this.setupHeaderStyles();
    }

    const currentScrollY = window.scrollY;

    // Rule 1: At top of page (scroll Y = 0), header is fully visible
    if (currentScrollY === 0) {
      this.updateHeaderTransform(0);
      this.previousScrollY = currentScrollY;
      return;
    }

    // Rule 2: Scrolling down (Current Y > Previous Y), show header
    if (currentScrollY > this.previousScrollY) {
      this.updateHeaderTransform(0);
    }
    // Rule 3: Scrolling up (Current Y < Previous Y), hide header
    else {
      this.updateHeaderTransform(-100);
    }

    this.previousScrollY = currentScrollY;
  }

  private updateHeaderTransform(translatePercent: number): void {
    if (!this.headerElement) return;
    this.headerElement.style.transform = `translateY(${translatePercent}%)`;
  }
}
