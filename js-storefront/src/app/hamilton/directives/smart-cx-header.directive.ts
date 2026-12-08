import {
  Directive,
  ElementRef,
  NgZone,
  OnInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Scroll-Aware Sticky Header Directive for SAP Composable Storefront
 *
 * Behavior:
 * - At scroll Y = 0: Header is fully visible (translateY(0))
 * - Scrolling down: Header slides up out of view (translateY(-100%))
 * - Scrolling up: Header slides down into view (translateY(0))
 *
 * Performance optimizations:
 * - Uses NgZone to run scroll listener outside Angular Change Detection
 * - SSR-safe with isPlatformBrowser check
 * - Minimal DOM thrashing with transform-based positioning
 *
 * Usage: Automatically applied to <cx-header> elements in the Spartacus storefront
 * @selector cx-header, #cx-header
 */
@Directive({
  selector: 'cx-header, #cx-header, [id="cx-header"]',
  standalone: true,
})
export class SmartCxHeaderDirective implements OnInit, OnDestroy {
  private previousScrollY = 0;
  private isBrowser: boolean;
  private scrollListener: (() => void) | null = null;

  constructor(
    private elementRef: ElementRef<HTMLElement>,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    console.log(
      '🎯 SmartCxHeaderDirective constructor - isBrowser:',
      this.isBrowser,
      'Element:',
      this.elementRef.nativeElement.tagName
    );
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      console.log('⚠️ SSR environment detected - skipping scroll listener');
      return; // Skip on SSR
    }

    console.log('✅ Initializing SmartCxHeaderDirective on', this.elementRef.nativeElement);

    // Initialize header styles
    this.setupHeaderStyles();

    // Run scroll listener outside Angular Change Detection for performance
    this.ngZone.runOutsideAngular(() => {
      this.setupScrollListener();
    });
  }

  private setupHeaderStyles(): void {
    const header = this.elementRef.nativeElement;
    console.log('🎨 Setting up header styles for:', header.tagName, header.id);

    // Ensure header can be transformed
    if (header.style.position !== 'fixed' && header.style.position !== 'sticky') {
      header.style.position = 'sticky';
    }

    header.style.top = '0';
    header.style.zIndex = '1020'; // Above page content, below modals
    header.style.transform = 'translateY(0)';
    header.style.transition = 'transform 0.3s ease-in-out';
    header.style.willChange = 'transform';
    header.style.width = '100%'; // Ensure full width
    
    console.log('✅ Header styles applied');
  }

  private setupScrollListener(): void {
    // Use passive listener for better scroll performance
    this.scrollListener = (): void => {
      const currentScrollY = window.scrollY;

      // Rule 1: At top of page (scroll Y = 0), header is fully visible
      if (currentScrollY === 0) {
        this.updateHeaderTransform(0);
        this.previousScrollY = currentScrollY;
        return;
      }

      // Rule 2: Scrolling down (Current Y > Previous Y), hide header
      if (currentScrollY > this.previousScrollY) {
        this.updateHeaderTransform(-100);
      }
      // Rule 3: Scrolling up (Current Y < Previous Y), show header
      else {
        this.updateHeaderTransform(0);
      }

      this.previousScrollY = currentScrollY;
    };

    // Add passive scroll listener
    window.addEventListener('scroll', this.scrollListener, { passive: true });
    console.log('✅ Scroll listener attached');
  }

  private updateHeaderTransform(translatePercent: number): void {
    const header = this.elementRef.nativeElement;
    header.style.transform = `translateY(${translatePercent}%)`;
  }

  ngOnDestroy(): void {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
      console.log('🗑️ Scroll listener removed');
    }
  }
}
