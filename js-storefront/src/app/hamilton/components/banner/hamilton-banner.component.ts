import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostBinding,
  OnDestroy,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import {
  CmsBannerComponent,
  CmsBannerComponentMedia,
  CmsResponsiveBannerComponentMedia,
  CmsService,
  Image,
  ImageGroup,
  PageType,
  SemanticPathService,
} from '@spartacus/core';
import { CmsComponentData, GenericLinkComponent, MediaModule } from '@spartacus/storefront';
import { Observable } from 'rxjs';
import { take, tap } from 'rxjs/operators';

/**
 * Hamilton Banner Override (`cx-banner`)
 *
 * Replaces Spartacus's `BannerComponent` (mapped from the CMS `BannerComponent` /
 * `SimpleResponsiveBannerComponent` component types - see hamilton-components.config.ts).
 * Keeps the same `CmsComponentData<CmsBannerComponent>` + `SemanticPathService` + `CmsService`
 * plumbing as the Spartacus default (routerLink resolution from urlLink/contentPage/product/
 * category, external-link target, image + alt-text lookup) so authoring behaviour in the CMS is
 * unchanged; only presentation is customized:
 *
 * - Full-bleed layout: no left/right margin, the banner fills the width of its slot (see
 *   hamilton-banner.component.scss) rather than the Spartacus default's `var(--cx-margin)` gutter
 *   on the image.
 * - Responsive sizing: headline/content copy and spacing scale by breakpoint instead of the
 *   default's fixed viewport-relative units.
 * - One-time scroll fade-in: the banner fades/slides into view the first time it scrolls into the
 *   viewport (also covers the "above the fold" case, since `IntersectionObserver` fires
 *   immediately for an already-visible element on `observe()`). The observer disconnects after
 *   that first reveal, so scrolling the banner out and back into view afterward is instant with no
 *   repeat animation ("normal behaviour").
 */
@Component({
  selector: 'hamilton-cx-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, GenericLinkComponent, MediaModule],
  templateUrl: './hamilton-banner.component.html',
  styleUrls: ['./hamilton-banner.component.scss'],
})
export class HamiltonBannerComponent implements AfterViewInit, OnDestroy {
  @HostBinding('class') styleClasses = '';

  routerLink: string | any[] | undefined;

  data$: Observable<CmsBannerComponent>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor(
    protected component: CmsComponentData<CmsBannerComponent>,
    protected urlService: SemanticPathService,
    protected cmsService: CmsService
  ) {
    this.data$ = this.component.data$.pipe(
      tap((data) => {
        console.log('Banner data:', data);
        this.setRouterLink(data);
        this.styleClasses = data.styleClasses ?? '';
      })
    );
  }

  ngAfterViewInit(): void {
    // SSR has no viewport to scroll - leave the host in its unrevealed CSS state here and let
    // the client-side IntersectionObserver below (once hydration runs) trigger the real fade-in
    // on the visitor's actual scroll/viewport position. Eagerly adding `cx-banner-in-view` on
    // the server would bake it into the markup hydration reuses as-is, so the animation would
    // silently never play on a fresh page load/refresh - exactly the case that matters most.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Older browsers without IntersectionObserver get no animation at all - reveal immediately
    // rather than staying invisible forever.
    if (typeof IntersectionObserver === 'undefined') {
      this.elementRef.nativeElement.classList.add('cx-banner-in-view');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          this.elementRef.nativeElement.classList.add('cx-banner-in-view');
          this.observer?.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    this.observer.observe(this.elementRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /**
   * Returns `_blank` to force opening the link in a new window whenever the `data.external` flag
   * is set to true.
   */
  getTarget(data: CmsBannerComponent): string | null {
    return data.external === 'true' || data.external === true ? '_blank' : null;
  }

  getImage(data: CmsBannerComponent): Image | ImageGroup | undefined {
    // `data.media` is `CmsBannerComponentMedia | CmsResponsiveBannerComponentMedia`, which is
    // structurally an `Image` or a per-format `ImageGroup` respectively - same cast Spartacus's
    // own BannerComponent makes for `cx-media`'s `container` input.
    return data.media as Image | ImageGroup | undefined;
  }

  getImageAltText(data: CmsBannerComponent): string | undefined {
    // Narrowed on the raw CMS media union (unlike the `Image | ImageGroup` cast `getImage()`
    // returns for `cx-media`) since `ImageGroup`'s index signature would otherwise stop
    // TypeScript from narrowing `'url' in img` to a single branch.
    const media: CmsBannerComponentMedia | CmsResponsiveBannerComponentMedia | undefined =
      data.media;
    if (!media) {
      return undefined;
    }
    // assuming all media formats share the same alt text
    return 'url' in media ? media.altText : Object.values(media)[0]?.altText;
  }

  getLinkAriaLabel(data: CmsBannerComponent): string | undefined {
    return data.headline ?? this.getImageAltText(data);
  }

  private setRouterLink(data: CmsBannerComponent): void {
    // `SemanticPathService.transform()` returns `UrlCommands` (`string | any[]`), matching
    // `cx-generic-link`'s `url` input - same as the Spartacus default's untyped assignment here.
    if (data.urlLink) {
      this.routerLink = data.urlLink;
    } else if (data.contentPage) {
      this.cmsService
        .getPage({ id: data.contentPage, type: PageType.CONTENT_PAGE })
        .pipe(take(1))
        .subscribe((page) => (this.routerLink = page?.label));
    } else if (data.product) {
      this.routerLink = this.urlService.transform({
        cxRoute: 'product',
        params: { code: data.product },
      });
    } else if (data.category) {
      this.routerLink = this.urlService.transform({
        cxRoute: 'category',
        params: { code: data.category },
      });
    } else {
      this.routerLink = undefined;
    }
  }
}
