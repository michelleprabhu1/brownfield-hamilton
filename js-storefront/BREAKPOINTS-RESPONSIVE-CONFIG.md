# Breakpoint Configuration & Responsive Layout Guide

**Date:** 2026-09-04  
**Project:** Hamilton Storefront  
**Framework:** Angular + Spartacus + Bootstrap 5 Media Queries

---

## Overview

This guide documents the responsive breakpoint configuration for the Hamilton Storefront, specifically for displaying the hamburger menu on mobile/tablet devices and hiding it on desktop.

## Bootstrap 5 Breakpoints (Spartacus Standard)

| Breakpoint | Min Width | Max Width | Use Case |
|-----------|-----------|-----------|----------|
| **xs** | 0px | — | Default (mobile-first) |
| **sm** | 576px | — | Small devices |
| **md** | 768px | — | **Tablet starts** |
| **lg** | 992px | — | **Desktop starts** |
| **xl** | 1200px | — | Large desktop |
| **xxl** | 1400px | — | Extra large desktop |

## Layout Configuration

### File: `src/app/config/hamilton-layout.config.ts`

The layout now includes:

```typescript
export const hamiltonLayoutConfig: LayoutConfig = {
  layoutSlots: {
    // Full navigation on desktop
    header: {
      slots: ['SiteLogo', 'NavigationBar', 'SearchBox', 'SiteLogin', 'MiniCart'],
    },
    
    // Hamburger menu for mobile/tablet
    PreHeader: {
      slots: ['HamburgerMenuSlot'],
    },
    
    // Breadcrumbs above main content
    PreContentSlot: {
      slots: ['BreadcrumbSlot'],
    },
  },
};
```

### Layout Structure per Breakpoint

#### **MOBILE** (<768px / md)
```
╔═══════════════════════════════════════╗
║ 🍔  Logo  🔍  👤  🛒                  ║  ← PreHeader (Hamburger)
╠═══════════════════════════════════════╣
║ [Navigation Menu - Drawer]            ║  ← Collapsed NavigationBar
║ Product 1                             ║
║ Product 2                             ║
║ Help                                  ║
╚═══════════════════════════════════════╝
```

#### **TABLET** (768px - 991px / md)
```
╔═══════════════════════════════════════╗
║ 🍔  Logo  🔍             👤  🛒      ║  ← PreHeader (Hamburger)
╠═══════════════════════════════════════╣
║ [Simplified Navigation]               ║  ← Compact NavigationBar
║                                       ║
║ Main Content Area                     ║
╚═══════════════════════════════════════╝
```

#### **DESKTOP** (≥992px / lg)
```
╔════════════════════════════════════════════════════════╗
║ Logo │ Product │ Catalog │ Deals  🔍      👤    🛒   ║  ← No PreHeader
╠════════════════════════════════════════════════════════╣
║ Breadcrumb: Home > Products > Category                ║  ← PreContentSlot
╠════════════════════════════════════════════════════════╣
║                                                        ║
║              Main Content Area (Full Width)            ║
╚════════════════════════════════════════════════════════╝
```

---

## CSS Utility Classes

File: `src/styles/theme/_breakpoints.scss`

### Visibility Classes

Use these utility classes for responsive content visibility:

```scss
// Show on mobile only (< 768px)
.show-on-mobile { }

// Show on tablet only (768px - 991px)
.show-on-tablet { }

// Show on tablet and up (≥ 768px)
.show-on-tablet-up { }

// Show on desktop only (≥ 992px)
.show-on-desktop { }

// Hide on mobile (≥ 768px)
.hide-on-mobile { }

// Hide on tablet only (768px - 991px)
.hide-on-tablet { }

// Hide on desktop (< 992px)
.hide-on-desktop { }
```

**Example Usage in Template:**
```html
<!-- Search box - full on desktop, icon-only on mobile -->
<div class="SearchBox show-on-desktop">
  <input type="search" placeholder="Search products..." />
</div>

<div class="show-on-mobile">
  <button class="search-icon">🔍</button>
</div>

<!-- Navigation - full on desktop, drawer on mobile -->
<nav class="NavigationBar show-on-desktop">
  <ul>
    <li>Products</li>
    <li>Categories</li>
  </ul>
</nav>

<div class="navigation-drawer" [class.is-open]="menuOpen">
  <!-- Mobile menu items -->
</div>
```

---

## Hamburger Menu Component Implementation

### 1. Create Hamburger Menu Component

```bash
ng generate component components/hamburger-menu
```

### 2. Component TypeScript (`hamburger-menu.component.ts`)

```typescript
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hamburger-menu',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      class="hamburger-menu-button" 
      (click)="toggleMenu()"
      [attr.aria-expanded]="isOpen"
      aria-label="Toggle navigation menu"
    >
      <div class="hamburger-icon" [class.is-expanded]="isOpen">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </button>
  `,
  styleUrls: ['./hamburger-menu.component.scss']
})
export class HamburgerMenuComponent {
  @Output() menuToggled = new EventEmitter<boolean>();
  
  isOpen = false;

  toggleMenu() {
    this.isOpen = !this.isOpen;
    this.menuToggled.emit(this.isOpen);
  }

  closeMenu() {
    this.isOpen = false;
    this.menuToggled.emit(false);
  }
}
```

### 3. Register Component in Spartacus

In your component mapping module:

```typescript
import { ComponentConfig, SPARTACUS_COMPONENT } from '@spartacus/storefront';
import { HamburgerMenuComponent } from './components/hamburger-menu/hamburger-menu.component';

export const hamiltionComponentsConfig: ComponentConfig = {
  [SPARTACUS_COMPONENT.HAMBURGER_MENU]: {
    component: HamburgerMenuComponent,
  },
};
```

---

## SCSS Media Queries Reference

### How to Use Media Breakpoints in SCSS

**File:** `src/styles/theme/_breakpoints.scss`

```scss
// Using Spartacus media-breakpoint mixins (Bootstrap)

// Show on desktop and up (≥ 992px)
@include media-breakpoint-up(lg) {
  .navigation-bar {
    display: flex;
  }
}

// Show on tablet and down (< 992px)
@include media-breakpoint-down(md) {
  .navigation-bar {
    display: none;
  }
}

// Show on tablet only (768px - 991px)
@include media-breakpoint-only(md) {
  .search-box {
    max-width: 250px;
  }
}

// Mobile-first approach (> 576px)
@include media-breakpoint-up(sm) {
  .padding {
    padding: 1rem; // 576px and up
  }
}
```

### Common Breakpoint Combinations

```scss
// Mobile only (< 768px)
@include media-breakpoint-down(sm) { }

// Tablet and up (≥ 768px)
@include media-breakpoint-up(md) { }

// Tablet only (768px - 991px)
@include media-breakpoint-only(md) { }

// Desktop only (≥ 992px)
@include media-breakpoint-up(lg) { }

// Tablet and down (< 992px)
@include media-breakpoint-down(md) { }
```

---

## PreHeader Slot Configuration

The `PreHeader` slot is now available for mobile-specific components:

**Visibility:**
- ✅ **Visible** on mobile (<768px)
- ✅ **Visible** on tablet (768px - 991px)
- ❌ **Hidden** on desktop (≥992px)

**Current Content:**
- `HamburgerMenuSlot` — Contains the hamburger menu button

**To Add Components:**

```typescript
// In your layout config or component mapping
layoutSlots: {
  PreHeader: {
    slots: ['HamburgerMenuSlot', 'MobileSearchSlot', 'MobileNotificationBell'],
  }
}
```

---

## CSS Variables Used

| Variable | Value | Usage |
|----------|-------|-------|
| `--cx-space-sm` | 14px | Small spacing |
| `--cx-space-md` | 1rem | Medium spacing |
| `--cx-space-lg` | 1.5rem | Large spacing |
| `--cx-color-light` | #fff | Light backgrounds |
| `--cx-color-inverse` | Text color | Text on light backgrounds |
| `--cx-color-border` | Border color | Borders |
| `--cx-transition-duration` | 0.3s | Animation timing |

---

## Testing Responsive Layout

### Browser DevTools

1. **Open DevTools** (F12 / Cmd+Option+I)
2. **Toggle Device Toolbar** (Cmd+Shift+M / Ctrl+Shift+M)
3. **Test Breakpoints:**
   - Mobile: 375px (iPhone SE)
   - Tablet: 768px (iPad)
   - Desktop: 1024px+ (Desktop)

### CSS Classes to Test

```html
<!-- Test hamburger visibility -->
<div class="PreHeader">
  <!-- Should only show on mobile/tablet -->
</div>

<!-- Test navigation visibility -->
<nav class="NavigationBar">
  <!-- Should only show on desktop -->
</nav>

<!-- Test utility classes -->
<div class="show-on-mobile">Mobile only content</div>
<div class="show-on-desktop">Desktop only content</div>
```

---

## Implementation Checklist

- [ ] **Layout Config Updated** — `hamilton-layout.config.ts` includes PreHeader slot
- [ ] **Breakpoints SCSS Created** — `_breakpoints.scss` file with utilities
- [ ] **Theme Imports Updated** — `theme.scss` imports breakpoints
- [ ] **Hamburger Component Created** — Component with toggle functionality
- [ ] **Component Registered** — Spartacus component mapping configured
- [ ] **Navigation Drawer Template** — Mobile menu drawer markup
- [ ] **Responsive Tests Passed** — Tested at xs, md, lg breakpoints
- [ ] **Accessibility Verified** — aria-expanded, aria-label on hamburger
- [ ] **Animations Smooth** — CSS transitions for menu toggle
- [ ] **No CSS Conflicts** — No duplicate styles with Spartacus defaults

---

## Troubleshooting

### Hamburger Menu Not Showing on Mobile

**Check:**
1. Is PreHeader slot registered in layout config?
2. Is `_breakpoints.scss` imported in `theme.scss`?
3. Is component mapped to `HamburgerMenuSlot`?
4. Check browser DevTools → Inspect `.PreHeader` → Verify `display: flex` (not `display: none`)

### Navigation Bar Showing on Mobile (Should Hide)

**Check:**
1. Ensure `.NavigationBar` has `@include media-breakpoint-down(md) { display: none !important; }`
2. Check for conflicting styles in component-overrides.scss
3. Use `!important` to override Spartacus defaults if needed

### Spacing Not Consistent

**Check:**
1. Verify CSS variables are defined in `_root.scss`
2. Ensure `--cx-space-sm`, `--cx-space-md`, `--cx-space-lg` are available
3. Check if legacy hardcoded values are overriding variables

---

## References

- [Bootstrap 5 Media Queries](https://getbootstrap.com/docs/5.0/layout/breakpoints/)
- [Spartacus Responsive Design](https://sap.github.io/cloud-commerce-spartacus-storefront-docs/)
- [Mobile-First Approach](https://mobile.smashingmagazine.com/2016/11/worlds-easiest-language-media-queries/)
