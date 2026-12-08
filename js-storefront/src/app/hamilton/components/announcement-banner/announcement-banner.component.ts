import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericLinkComponent } from '@spartacus/storefront';
import { MegaMenuService } from '../category-navigation/mega-menu.service';

/**
 * Hamilton Announcement Banner
 *
 * Dismissible banner that appears above the header.
 * Hardcoded content loaded from MegaMenuService config.
 * Dismissal state persists in sessionStorage.
 */
@Component({
  selector: 'app-announcement-banner',
  standalone: true,
  imports: [CommonModule, GenericLinkComponent],
  template: `
    <div *ngIf="!isDismissed && (announcement$ | async) as announcement" class="announcement-banner">
      <div class="announcement-container">
        <p class="announcement-text">
          {{ announcement.text }}
          <cx-generic-link [url]="announcement.linkHref" [class]="'announcement-link'">
            {{ announcement.linkText }}
          </cx-generic-link>
        </p>
        <button class="announcement-close" (click)="dismiss()" aria-label="Dismiss announcement">
          ✕
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./announcement-banner.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnouncementBannerComponent implements OnInit {
  announcement$ = this.megaMenuService.getAnnouncement();
  isDismissed = false;

  private readonly DISMISS_KEY = 'hamilton-announcement-dismissed';

  constructor(private megaMenuService: MegaMenuService) {}

  ngOnInit(): void {
    // Check if user dismissed banner in this session
    this.isDismissed = sessionStorage.getItem(this.DISMISS_KEY) === 'true';
  }

  dismiss(): void {
    this.isDismissed = true;
    sessionStorage.setItem(this.DISMISS_KEY, 'true');
  }
}
