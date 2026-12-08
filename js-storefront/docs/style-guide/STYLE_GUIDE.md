# powertools-spa — Style Guide
## SAP Composable Storefront (Spartacus)

> **Base store:** `powertools-spa` · **Channel:** B2B
> **Theme:** Santorini Updated (`$useLatestStyles: true`)
> **Languages:** `en` (USD) · `ca` (CAD)
> **Default language / currency:** `en` / `USD`

This document is the authoritative design-system reference for the `powertools-spa` Spartacus application. Use it as a template when onboarding a new base store — override only the SCSS variables listed here and every component updates automatically.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [File Map](#file-map)
3. [Design Tokens — Colors](#design-tokens--colors)
4. [Design Tokens — Typography](#design-tokens--typography)
5. [Design Tokens — Spacing](#design-tokens--spacing)
6. [Design Tokens — Borders & Radius](#design-tokens--borders--radius)
7. [Design Tokens — Grid & Breakpoints](#design-tokens--grid--breakpoints)
8. [Design Tokens — Focus States](#design-tokens--focus-states)
9. [Spartacus Feature Flags](#spartacus-feature-flags)
10. [Components](#components)
    - [Buttons](#buttons)
    - [Forms](#forms)
    - [Cards](#cards)
    - [Alerts & Global Messages](#alerts--global-messages)
    - [Badges](#badges)
    - [Navigation](#navigation)
    - [Breadcrumb](#breadcrumb)
    - [Tables](#tables)
    - [Pagination](#pagination)
    - [Modals](#modals)
    - [Dropdowns](#dropdowns)
    - [Spinners](#spinners)
    - [Ghost / Skeleton Loading](#ghost--skeleton-loading)
11. [Site Context Configuration](#site-context-configuration)
12. [Import Order (styles.scss)](#import-order-stylesscss)
13. [How to Use as a Template](#how-to-use-as-a-template)

---

## Architecture Overview

```
styles-config.scss          ← SCSS feature flags (single source of truth)
    └── src/styles.scss     ← Global import orchestrator
            ├── @spartacus/styles/scss/core
            ├── Bootstrap 4 vendor files (from @spartacus/styles/vendor)
            └── @spartacus/styles/index
```

The **Santorini Updated** theme is activated by setting `$useLatestStyles: true` in `src/styles-config.scss` before any Spartacus imports. This causes Spartacus to load `theme/santorini-updated/_variables.scss` instead of the legacy `santorini` theme.

---

## File Map

| File | Purpose |
|------|---------|
| `src/styles-config.scss` | SCSS feature flags. `$useLatestStyles: true` activates Santorini Updated. |
| `src/styles.scss` | Global import order: styles-config → Spartacus core → Bootstrap vendor → Spartacus styles. |
| `src/styles/spartacus/*.scss` | Per-feature lazy-loaded style chunks — cart, checkout, product, order, organization, quote, user, asm, storefinder, etc. |
| `node_modules/@spartacus/styles/scss/theme/santorini-updated/_variables.scss` | **Primary source of design tokens.** All Spartacus theme variables. |
| `node_modules/@spartacus/styles/vendor/bootstrap/scss/_variables.scss` | Bootstrap 4 base variables (grays, spacers, grid, radius). |
| `src/app/config/site-context.config.ts` | Site registry. Default: `powertools-spa` (B2B). |
| `docs/style-guide/index.html` | Visual style guide (open in browser — no build step). |
| `docs/style-guide/STYLE_GUIDE.md` | This file — Markdown reference. |

---

## Design Tokens — Colors

Source: `node_modules/@spartacus/styles/scss/theme/santorini-updated/_variables.scss`

### Brand / Primary

| SCSS Variable | Hex Value | Use |
|---------------|-----------|-----|
| `$primary` | `#055f9f` | Primary buttons, links, active nav, pagination active |
| `$primary-accent` | `#0f4880` | Primary button hover, emphasis |
| `$secondary` | `#556b82` | Secondary buttons, muted text |
| `$visual-focus` | `#1f3a93` | Focus outline color |
| `$background-focus` | `rgba(80, 176, 244, 0.1)` | Focus ring fill / box-shadow |
| `$border-focus` | `rgba(166, 204, 232, 0.6)` | Focus ring outer border |

### Status Colors

| SCSS Variable | Hex Value | Accent | Use |
|---------------|-----------|--------|-----|
| `$success` | `#256f3a` | `$success-accent: #f0fbe4` | Success alerts, valid inputs, in-stock badges |
| `$danger` | `#aa0808` | `$danger-accent: #fff1f1` | Error alerts, invalid inputs, rejection badges |
| `$warning` | `#b44f00` | `$warning-accent: #fff5df` | Warning alerts, pending badges |
| `$info` | `#0064d8` | `$info-accent: #deeffe` | Info alerts, quote badges |

### Surface / Neutral

| SCSS Variable | Hex Value | Use |
|---------------|-----------|-----|
| `$inverse` | `#ffffff` | Page background, card surfaces |
| `$background` | `#f4f4f4` | App background, input focus background |
| `$light` | `#f1f1f1` | Input borders, table headers, muted surfaces |
| `$medium` | `#d3d6db` | Spinner track, dividers, muted borders |
| `$dark` | `#77818b` | Input focus border, secondary text |
| `$text` | `#14293a` | Body text (near-black), headings |
| `$background-dark` | `#212738` | Header / nav background, modal backdrop |

### Bootstrap 4 Gray Scale (used by Spartacus internally)

| Variable | Value |
|----------|-------|
| `$gray-100` | `#f8f9fa` |
| `$gray-200` | `#e9ecef` |
| `$gray-300` | `#dee2e6` |
| `$gray-400` | `#ced4da` |
| `$gray-500` | `#adb5bd` |
| `$gray-600` | `#6c757d` |
| `$gray-700` | `#495057` |
| `$gray-800` | `#343a40` |
| `$gray-900` | `#212529` |

---

## Design Tokens — Typography

Source: `santorini-updated/_variables.scss` + Bootstrap 4

```scss
$font-family-sans-serif: 'Open Sans', -apple-system, BlinkMacSystemFont,
                          'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;

$font-url: 'https://fonts.googleapis.com/css?family=Open+Sans:300,400,600,700';
```

### Font Sizes

| Variable | Computed | px | Use |
|----------|----------|----|-----|
| `$font-size-base` | `1rem` | 16px | Default body text |
| `$h1-font-size` | `$font-size-base * 2` | 32px | Page titles |
| `$h2-font-size` | `$font-size-base * 1.5` | 24px | Section headings |
| `$h3-font-size` | `$font-size-base * 1.375` | 22px | Sub-section headings, modal titles |
| `$h4-font-size` | `$font-size-base` | 16px | Component labels, card titles |
| `$h5-font-size` | `$font-size-base` | 16px | Same as h4 |
| `$small-font-size` | `$font-size-base * 0.875` | 14px | Captions, form hints, badges |

### Font Weights

| Variable | Value | Label |
|----------|-------|-------|
| `$font-weight-light` | `'light'` → 300 | Light |
| `$font-weight-normal` | `'normal'` → 400 | Regular body |
| `$font-weight-semi` | `'semi'` → 600 | Headings, labels, buttons |
| `$font-weight-bold` | `'bold'` → 700 | Strong emphasis |

### Line Heights & Margins

| Variable | Value | Use |
|----------|-------|-----|
| `$line-height-base` | `1.6` | Body text |
| `$headings-line-height` | `1.2222` | All headings |
| `$paragraph-margin-bottom` | `1.5rem` | Body paragraph spacing |
| `$label-margin-bottom` | `0.375rem` | Form label → input gap |

---

## Design Tokens — Spacing

Bootstrap 4 spacer system. Base unit: `$spacer = 1rem (16px)`.

| Bootstrap Utility Class | Value | px |
|------------------------|-------|----|
| `m-1` / `p-1` | `$spacer * 0.25` | 4px |
| `m-2` / `p-2` | `$spacer * 0.5` | 8px |
| `m-3` / `p-3` | `$spacer * 1` | 16px |
| `m-4` / `p-4` | `$spacer * 1.5` | 24px |
| `m-5` / `p-5` | `$spacer * 3` | 48px |

### Overridden Spacing Values

| Variable | Value | Applied to |
|----------|-------|-----------|
| `$grid-gutter-width` | `30px` | Column gutters |
| `$paragraph-margin-bottom` | `1.5rem` | `<p>` spacing |
| `$btn-padding-y` | `14px` | Button height control |
| `$input-padding-y` | `0.6875rem (11px)` | Input / select padding |
| `$alert-padding-y` | `20px` | Alert vertical padding |
| `$alert-padding-x` | `20px` | Alert horizontal padding |

---

## Design Tokens — Borders & Radius

| Variable | Value | Applied to |
|----------|-------|-----------|
| `$border-radius` | `0.25rem (4px)` | Buttons, inputs, cards, dropdowns — **default** |
| `$border-radius-sm` | `0.2rem` | Small buttons, small badges |
| `$border-radius-lg` | `0.3rem` | Large modals |
| `$alert-border-radius` | `0` | Alert bars (no rounded corners) |
| `$input-border-color` | `$light (#f1f1f1)` | Default input border |
| `$input-focus-border-color` | `$dark (#77818b)` | Focused input border |
| `$input-focus-bg` | `$background (#f4f4f4)` | Focused input fill |
| `$input-btn-focus-box-shadow` | `none` | Removed — handled by `$visual-focus` |

---

## Design Tokens — Grid & Breakpoints

| Token | Value | Notes |
|-------|-------|-------|
| `$grid-columns` | `12` | Bootstrap 4 standard |
| `$grid-gutter-width` | `30px` | Overridden from Bootstrap default |
| xs | `< 576px` | Mobile-first default (no suffix) |
| sm | `≥ 576px` | `.col-sm-*` |
| md | `≥ 768px` | `.col-md-*` (tablet) |
| lg | `≥ 992px` | `.col-lg-*` (desktop) |
| xl | `≥ 1200px` | `.col-xl-*` (wide) |

---

## Design Tokens — Focus States

Spartacus replaces Bootstrap's default `$input-btn-focus-box-shadow` with a custom three-property visual focus system:

```scss
$visual-focus:        #1f3a93          // 2px solid outline
$background-focus:    rgba(80, 176, 244, 0.1)  // box-shadow inner fill
$border-focus:        rgba(166, 204, 232, 0.6) // box-shadow outer ring
$input-btn-focus-box-shadow: none     // Bootstrap default removed
```

Applied CSS pattern:
```css
outline: 2px solid #1f3a93;
outline-offset: 2px;
box-shadow: 0 0 0 4px rgba(80, 176, 244, 0.1);
```

---

## Spartacus Feature Flags

Declared in `src/styles-config.scss`. These SCSS variables are consumed by Spartacus style partials at **compile time**.

```scss
$useLatestStyles: true;    // Activates Santorini Updated theme
```

Set implicitly in `santorini-updated/_variables.scss` (do not override unless intentional):

| Variable | Value | Effect |
|----------|-------|--------|
| `$spinWhileLoading` | `true` | cx-spinner overlay when lazy-loaded modules load |
| `$spinWhileWaiting` | `true` | cx-spinner during async OCC API calls |
| `$overlayWhileLoading` | `true` | Ghost/skeleton overlay on route transitions |
| `$zoomThumbOnHover` | `true` | Product thumbnail zoom on hover (PDP) |
| `$useTabsOnPDP` | `true` | Tab-based layout on product detail page |
| `$useAccordionOnly` | `true` | Facet list as accordion only on mobile |

---

## Components

### Buttons

Spartacus uses Bootstrap 4 `.btn` classes. Spartacus adds `.cx-btn` context wrappers internally.

| Class | Background | Text | Border | Hover |
|-------|-----------|------|--------|-------|
| `.btn-primary` | `$primary (#055f9f)` | white | `$primary` | `$primary-accent (#0f4880)` |
| `.btn-secondary` | `$secondary (#556b82)` | white | `$secondary` | darken |
| `.btn-outline-primary` | transparent | `$primary` | `$primary` | `$primary` bg |
| `.btn-success` | `$success (#256f3a)` | white | `$success` | darken |
| `.btn-danger` | `$danger (#aa0808)` | white | `$danger` | darken |
| `.btn-warning` | `$warning (#b44f00)` | white | `$warning` | darken |
| `.btn-link` | transparent | `$primary` | none | `$primary-accent` |

**Sizing:**

| Modifier | Padding Y | Font size | Radius |
|----------|----------|-----------|--------|
| `.btn-sm` | `0.5rem` | `0.875rem` | `$border-radius-sm` |
| (default) | `14px ($btn-padding-y)` | `1rem` | `$border-radius` |
| `.btn-lg` | `1.125rem` | `1.125rem` | `$border-radius-lg` |

**Disabled:** `opacity: 0.65; pointer-events: none`

---

### Forms

| Property | Variable | Value |
|----------|----------|-------|
| Input height | `$input-height` | `48px` |
| Padding Y | `$input-padding-y` | `0.6875rem` |
| Padding X | `$input-padding-x` | `0.75rem` |
| Border color | `$input-border-color = $light` | `#f1f1f1` |
| Focus border | `$input-focus-border-color = $dark` | `#77818b` |
| Focus background | `$input-focus-bg = $background` | `#f4f4f4` |
| Placeholder | `lighten($text, 50)` | ~`rgba(20,41,58,0.4)` |
| Custom select bg | `$custom-select-bg = white` | `#ffffff` |

**Validation states:**
- `.is-invalid` / `.is-valid` on `.form-control`
- `.invalid-feedback` and `.valid-feedback` for helper text

---

### Cards

Bootstrap 4 `.card` structure used by Spartacus components:

```html
<div class="card">
  <div class="card-header">…</div>
  <div class="card-body">
    <h5 class="card-title">…</h5>
    <p class="card-text">…</p>
  </div>
  <div class="card-footer">…</div>
</div>
```

- Border: `1px solid rgba(0,0,0,0.125)`
- Radius: `$border-radius (0.25rem)`
- Background: `$inverse (#ffffff)`
- Header/footer bg: `rgba(0,0,0,0.03)` / `$background (#f4f4f4)`

---

### Alerts & Global Messages

**Bootstrap `.alert`** (component-level):
- `$alert-padding-y: 20px` · `$alert-padding-x: 20px`
- `$alert-border-radius: 0` (no rounded corners)
- Background = accent color (`$success-accent`, `$danger-accent`, etc.)
- Border = status color

**`cx-global-message`** (full-width banners):
- No border-radius
- Left border accent: `4px solid <status-color>`
- Background = accent color

| Type | Background | Border/Text Color |
|------|-----------|-------------------|
| Success | `$success-accent (#f0fbe4)` | `$success (#256f3a)` |
| Danger/Error | `$danger-accent (#fff1f1)` | `$danger (#aa0808)` |
| Warning | `$warning-accent (#fff5df)` | `$warning (#b44f00)` |
| Info | `$info-accent (#deeffe)` | `$info (#0064d8)` |

---

### Badges

Bootstrap 4 `.badge`. Spartacus uses `.badge-pill` for status indicators.

| Class | Background | Text |
|-------|-----------|------|
| `.badge-primary` | `$primary` | white |
| `.badge-secondary` | `$secondary` | white |
| `.badge-success` | `$success` | white |
| `.badge-danger` | `$danger` | white |
| `.badge-warning` | `$warning` | white |
| `.badge-info` | `$info` | white |
| `.badge-light` | `$light` | `$text` |
| `.badge-dark` | `$background-dark` | white |
| `.badge-pill` | — | `border-radius: 9999px` |

---

### Navigation

**`cx-navigation`** renders inside a dark header (`$background-dark: #212738`).

| State | Text color | Border-bottom |
|-------|-----------|---------------|
| Default | `rgba(255,255,255,0.75)` | transparent |
| Hover | `#ffffff` | `$primary (#055f9f)` |
| Active | `#ffffff` | `$primary (#055f9f)` |

---

### Breadcrumb

Bootstrap 4 `.breadcrumb`. Separator: `/` via CSS `content`.

- Link color: `$primary`
- Active item: `$gray-600`
- No background (transparent)

---

### Tables

**`cx-table`** — Spartacus B2B table component.

| Part | Style |
|------|-------|
| Header row | `background: $background (#f4f4f4)` + `border-bottom: 2px solid $gray-300` |
| `th` | `font-weight: $font-weight-semi` · `color: $text` |
| `td` | `border-bottom: 1px solid $gray-200` |
| Row hover | `background: $background` |

---

### Pagination

**`cx-pagination`** — wraps Bootstrap pagination classes.

| State | Background | Border | Text |
|-------|-----------|--------|------|
| Default | `$inverse` | `$gray-300` | `$primary` |
| Hover | `$primary` | `$primary` | white |
| Active | `$primary` | `$primary` | white |
| Disabled | — | — | `$gray-400` |

---

### Modals

**`cx-modal`** wraps Bootstrap `.modal`.

- Backdrop: `rgba(33, 39, 56, 0.5)` — `$background-dark` at 50% opacity
- Box shadow: `0 10px 40px rgba(0,0,0,0.2)`
- Border-radius: `$border-radius (0.25rem)`
- Header title: `$h3-font-size`, `$font-weight-semi`
- Header/footer border: `$gray-200`

---

### Dropdowns

Bootstrap 4 `.dropdown-menu`.

- Border: `1px solid rgba(0,0,0,0.15)`
- Box shadow: `0 0.5rem 1rem rgba(0,0,0,0.175)`
- Radius: `$border-radius`
- Item hover: `background: $background (#f4f4f4)` · `color: $primary`
- Item active: `background: $primary` · `color: white`

---

### Spinners

**`cx-spinner`** — shown when `$spinWhileLoading: true` and `$spinWhileWaiting: true`.

```css
border-color: $medium (#d3d6db);        /* track */
border-right-color: $primary (#055f9f); /* active arc */
animation: spin 0.75s linear infinite;
```

---

### Ghost / Skeleton Loading

Shown when `$overlayWhileLoading: true`. Shimmer animation over `$light` / gray-200.

```css
background: linear-gradient(90deg, $light 25%, $gray-200 50%, $light 75%);
background-size: 200% 100%;
animation: shimmer 1.5s infinite;
```

---

## Site Context Configuration

Source: `src/app/config/site-context.config.ts`

```typescript
'powertools-spa': {
  baseSite:   'powertools-spa',
  baseUrl:    OCC_BASE_URL,   // https://cxstore.knackintradev.com:9002
  oAuthClientId: 'mobile_android_public_powertools-spa',
  channel:    'B2B',
  languageCurrencyMap: [
    { language: 'en', currency: 'USD' },
    { language: 'ca', currency: 'CAD' },
  ],
  defaultLanguage: 'en',
  defaultCurrency: 'USD',
}

export const DEFAULT_SITE_KEY = 'powertools-spa';
```

---

## Import Order (styles.scss)

The order is critical. Changing it causes Spartacus variables to not resolve correctly.

```scss
/* 1. Feature flags — MUST be first */
@import 'styles-config';

/* 2. Spartacus core (imports theme variables, mixins, functions) */
@import '@spartacus/styles/scss/core';

/* 3. Bootstrap 4 vendor files (in order) */
@import '@spartacus/styles/vendor/bootstrap/scss/reboot';
@import '@spartacus/styles/vendor/bootstrap/scss/type';
@import '@spartacus/styles/vendor/bootstrap/scss/grid';
@import '@spartacus/styles/vendor/bootstrap/scss/utilities';
@import '@spartacus/styles/vendor/bootstrap/scss/transitions';
@import '@spartacus/styles/vendor/bootstrap/scss/dropdown';
@import '@spartacus/styles/vendor/bootstrap/scss/card';
@import '@spartacus/styles/vendor/bootstrap/scss/nav';
@import '@spartacus/styles/vendor/bootstrap/scss/buttons';
@import '@spartacus/styles/vendor/bootstrap/scss/forms';
@import '@spartacus/styles/vendor/bootstrap/scss/custom-forms';
@import '@spartacus/styles/vendor/bootstrap/scss/modal';
@import '@spartacus/styles/vendor/bootstrap/scss/close';
@import '@spartacus/styles/vendor/bootstrap/scss/alert';
@import '@spartacus/styles/vendor/bootstrap/scss/tooltip';

/* 4. Spartacus component styles — MUST be last */
@import '@spartacus/styles/index';

/* 5. Hamilton theme overrides (loaded after Spartacus so cascade wins) */
@import 'styles/theme';
```

---

## How to Use as a Template

To apply this system to a new base store:

### 1 — Register the site

In `src/app/config/site-context.config.ts`, add a new entry to `SITE_CONTEXT_MAP`:

```typescript
'my-new-store': {
  baseSite:   'my-new-store',
  baseUrl:    OCC_BASE_URL,
  oAuthClientId: 'mobile_android_public_my-new-store',
  channel:    'B2B',  // or 'B2C'
  languageCurrencyMap: [
    { language: 'en', currency: 'USD' },
  ],
  defaultLanguage: 'en',
  defaultCurrency: 'USD',
},
```

### 2 — Override brand colors

At the **top** of `src/styles-config.scss`, before `$useLatestStyles`:

```scss
// Brand overrides — set BEFORE $useLatestStyles
$primary:         #your-primary-color;
$primary-accent:  #your-primary-dark;
$secondary:       #your-secondary-color;
$visual-focus:    #your-focus-color;

// Keep this
$useLatestStyles: true;
```

Minimum required overrides for full brand change: `$primary`, `$primary-accent`, `$secondary`.

### 3 — Override typography

```scss
$font-family-sans-serif: 'Your Font', -apple-system, sans-serif;
```

Update the Google Fonts link in `src/index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=YourFont:wght@300;400;600;700&display=swap" rel="stylesheet" />
```

### 4 — Override sizing (optional)

```scss
$btn-padding-y:   12px;     // Button height
$input-height:    44px;     // Input height
$border-radius:   0.5rem;   // Rounded corners
$grid-gutter-width: 24px;   // Grid gap
```

### 5 — Keep the import order in styles.scss unchanged

Do not move imports. The order in `src/styles.scss` is load-order-sensitive.

### 6 — Verify visually

Open `docs/style-guide/index.html` in a browser. Update the CSS custom properties block at the top of the file to match your new SCSS variable values and confirm every component renders as expected before compiling the app.

### Automation note

Every component in Spartacus (buttons, forms, cards, alerts, badges, navigation, tables, pagination, modals, dropdowns, spinners) derives its visual style from the SCSS variables listed in this document. To automate theming: override `$primary`, `$secondary`, and status colors in `src/styles-config.scss` — no template or markup changes are required. Compile and all components update.
