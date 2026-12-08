import { Component, OnInit, Input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

/**
 * Custom Site Logo Component
 * 
 * Displays the site logo with fallback to assets if media is not available.
 * 
 * Features:
 * - Renders logo from CMS media
 * - Fallback to assets/logo.svg if media unavailable
 * - Clickable logo with navigation to home
 * - Responsive sizing
 * - Accessible alt text
 * - Proper error handling for missing images
 */
@Component({
  selector: 'app-site-logo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './site-logo.component.html',
  styleUrls: ['./site-logo.component.scss'],
})
export class SiteLogoComponent implements OnInit {
  @Input() media: any;
  @Input() urlLink: string = '/';
  @Input() altText: string = 'Site Logo';

  logoSrc: string = '';
  logoError = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.initializeLogoSource();
  }

  /**
   * Initialize logo source with fallback logic
   * Priority:
   * 1. CMS media URL (if available and not empty)
   * 2. Assets fallback path
   */
  private initializeLogoSource(): void {
    // Check if media exists and has a URL
    if (this.media?.url) {
      this.logoSrc = this.media.url;
    } else if (this.media?.code) {
      // If only code exists, construct path
      this.logoSrc = `/medias/${this.media.code}.svg`;
    } else {
      // Fallback to assets directory
      this.logoSrc = '/img/hamilton-logo.svg';
    }
  }

  /**
   * Handle image load error - fallback to assets logo
   */
  onImageError(): void {
    console.warn('Failed to load logo from:', this.logoSrc);
    this.logoError = true;
    
    // Use assets fallback
    if (this.logoSrc !== '/img/hamilton-logo.svg') {
      this.logoSrc = '/img/hamilton-logo.svg';
      this.logoError = false;
    }
  }

  /**
   * Navigate to URL link on logo click
   */
  navigateToLink(): void {
    if (this.urlLink) {
      this.router.navigateByUrl(this.urlLink);
    }
  }
}
