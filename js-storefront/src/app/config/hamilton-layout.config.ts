import { LayoutConfig } from '@spartacus/storefront';

/**
 * Hamilton Layout Configuration - Responsive Breakpoints
 * 
 * Defines the page layout structure with breakpoint-aware slot configuration:
 * 
 * ========== DESKTOP (≥992px / lg) ==========
 * Header Slots:
 * - SiteLogo
 * - NavigationBar
 * - SearchBox (collapsible custom component)
 * - SiteLogin
 * - MiniCart
 * 
 * PreHeader Slots (mobile only):
 * - None (hidden on desktop via CSS)
 * 
 * ========== TABLET (≥768px / md) ==========
 * Header Slots:
 * - SiteLogo
 * - NavigationBar (collapses or shows simplified)
 * - SearchBox
 * - SiteLogin
 * - MiniCart
 * 
 * PreHeader Slots:
 * - HamburgerMenuSlot (for navigation collapse)
 * 
 * ========== MOBILE (<768px / md) ==========
 * Header Slots:
 * - SiteLogo (left)
 * - SearchBox (center, collapsible)
 * - SiteLogin (right)
 * - MiniCart (right)
 * 
 * PreHeader Slots:
 * - HamburgerMenuSlot (hamburger icon for mobile menu)
 * 
 * Pre-Content Slots:
 * - BreadcrumbSlot (breadcrumb appears before main content)
 * 
 * Responsive Visibility (controlled via SCSS):
 * - .hide-on-mobile { @media (max-width: 767px) { display: none; } }
 * - .hide-on-tablet { @media (min-width: 768px) and (max-width: 991px) { display: none; } }
 * - .hide-on-desktop { @media (min-width: 992px) { display: none; } }
 * - .show-on-mobile { @media (min-width: 768px) { display: none; } }
 * - .show-on-tablet { @media (max-width: 767px), (min-width: 992px) { display: none; } }
 * - .show-on-desktop { @media (max-width: 991px) { display: none; } }
 */
export const hamiltonLayoutConfig: LayoutConfig = {
  layoutSlots: {
    // Desktop header layout (≥992px)
    header: {
      md: {
        slots: ['PreHeader','SiteLogo', 'NavigationBar', 'SearchBox', 'SiteLogin', 'MiniCart'],
      },
      sm: {
        slots: ['PreHeader','SiteLogo', 'NavigationBar', 'SearchBox', 'SiteLogin', 'MiniCart'],
      },
      lg: {
        slots: ['SiteLogo', 'NavigationBar', 'SearchBox', 'SiteLogin', 'MiniCart'],
      }
    },
    
    // Breadcrumb slot before main content
    PreContentSlot: {
      slots: ['BreadcrumbSlot'],
    },
  },
};
