# Hamilton CSS Properties - Applied Components Map

**Quick Reference:** Where each CSS property token is actually used in the codebase

---

## COLOR TOKENS - USAGE MAP

### Primary Colors
```
--color-primary-navy (#1c2d57)
├── Buttons: .btn-primary background
├── Headings: h1, h2, h3, h4, h5, h6 text color
├── Links: default link color (alternate)
├── Navigation: navbar background
├── Tables: thead background
├── Modal: header title
├── Modal: backdrop (at 35% opacity)
└── Various: Primary brand element

--color-primary-green (#00f091)
├── Focus: All focus ring colors
├── Buttons: .btn-primary hover state
├── Navigation: hover/active state
├── Pagination: active/hover state
├── Dropdowns: active item background
├── Links: hover state
├── Focus rings: Universal :focus-visible
└── Checkboxes: checked state border/background

--color-primary-green-dark (#00727a)
├── Links: default link color
├── Pagination: default page link color
└── Dropdowns: hover state text
```

### Neutral Colors
```
--color-neutral-white (#ffffff)
├── Body: background
├── Cards: background
├── Buttons: .btn-primary/.btn-secondary text
├── Badges: badge-primary text
└── General: backgrounds

--color-neutral-gray-50 (#f9fafa)
├── Tables: thead background
├── Tables: row hover background
├── Inputs: disabled state background
└── General: light backgrounds

--color-neutral-gray-100 (#efefef)
├── Borders: .border-color-light
├── Cards: bottom borders
├── Modal: header/footer borders
└── General: subtle borders

--color-neutral-gray-300 (#bcbdbd)
├── Borders: default border color
├── Checkboxes: unchecked state border
├── Buttons: disabled state border/background
└── General: medium borders

--color-neutral-gray-700 (#4b5563)
├── Inputs: placeholder text
└── General: secondary text

--color-neutral-gray-800 (#374151)
├── Body: default text color
├── Inputs: text color
├── Form labels: text
├── Tables: cell text
├── Headings: h4-h6
└── General: primary text
```

### Semantic/Status Colors
```
--color-success (#10b981)
├── .alert-success: border
├── .badge-success: background
├── .btn-success: background
└── Form: valid state indicator

--color-success-light (#d1fae5)
├── .alert-success: background

--color-success-dark (#065f46)
├── .btn-success: hover state
├── .alert-success: text color

--color-warning (#f59e0b)
├── .alert-warning: border
├── .badge-warning: background
└── Form: warning state indicator

--color-warning-light (#fef3c7)
├── .alert-warning: background

--color-warning-dark (#92400e)
├── .alert-warning: text color

--color-error (#ef4444)
├── .alert-danger: border
├── .badge-danger: background
├── .btn-danger: background
└── Form: error state indicator

--color-error-light (#fee2e2)
├── .alert-danger: background

--color-error-dark (#7f1d1d)
├── .btn-danger: hover state
├── .alert-danger: text color

--color-info (#3b82f6)
├── .alert-info: border
├── .badge-info: background
└── Form: info state

--color-info-light (#dbeafe)
├── .alert-info: background

--color-info-dark (#1e3a8a)
├── .alert-info: text color
```

---

## TYPOGRAPHY TOKENS - USAGE MAP

### Font Families
```
--font-family-primary (Outfit + fallback chain)
├── Body: all body text
├── Buttons: all button text
├── Forms: all form text
├── Headings: all headings
├── Navigation: nav items
└── General: system-wide default

--font-family-mono (Menlo, Monaco, Courier New)
└── Code: code blocks (available)
```

### Font Sizes
```
--font-size-4xl (2.25rem / 36px)
└── Headings: h1

--font-size-3xl (1.875rem / 30px)
└── Headings: h2

--font-size-2xl (1.5rem / 24px)
├── Headings: h3
├── Modals: title text
└── Mobile: h1 responsive

--font-size-xl (1.125rem / 18px)
├── Buttons: .btn-lg size
├── Mobile: h2 responsive
└── Component titles

--font-size-lg (1.0625rem / 17px)
└── Available: large body text

--font-size-base (1rem / 16px)
├── Body: default text
├── Buttons: standard size
├── Inputs: input text
├── Tables: cell text
└── General: standard size

--font-size-sm (0.875rem / 14px)
├── Forms: labels, hints
├── Badges: badge text
├── Pagination: page links
└── Small text

--font-size-xs (0.9375rem / 15px)
├── Badges: badge text
└── Small captions
```

### Font Weights
```
--font-weight-light (300)
└── Available: light display text

--font-weight-normal (400)
├── Body: paragraphs
├── Buttons: secondary
└── General: default

--font-weight-semibold (600)
├── Buttons: standard weight
├── Form labels: labels
├── Headings: h3-h6
├── Navigation: nav items
├── Badges: badge text
└── Small/important text

--font-weight-bold (700)
├── Headings: h1, h2
├── Modal: titles
├── Tables: th (table headers)
└── Emphasis: strong text
```

### Line Heights
```
--line-height-tight (1.2)
├── Headings: h1, h2, h3

--line-height-normal (1.4)
├── Body: default
├── Forms: labels
└── General

--line-height-relaxed (1.6)
├── Body: paragraphs
├── Tables: cells
└── Long-form text

--line-height-loose (1.8)
└── Available: very loose spacing
```

### Letter Spacing
```
--letter-spacing-normal (0)
├── General: default
└── All text

--letter-spacing-tight (-0.025em)
└── Available: condensed text

--letter-spacing-wide (0.05em)
└── Available: expanded text (e.g., labels, badges)
```

---

## SPACING TOKENS - USAGE MAP

### Base Scale (8px multiples)
```
--space-0: 0px
└── Reset: no spacing

--space-1: 0.25rem (4px)
├── Badges: internal padding
└── Very tight spacing

--space-2: 0.5rem (8px)
├── Gap aliases: --gap-xs
├── Padding aliases: --padding-xs
├── Checkboxes: gap (label spacing)
├── Badge: vertical padding
├── Form hints: margin-top
└── Tight spacing

--space-3: 0.75rem (12px)
├── Form groups: gap
└── Label spacing

--space-4: 1rem (16px)
├── Padding aliases: --padding-sm
├── Gap aliases: --gap-sm
├── Buttons: horizontal padding
├── Inputs: padding
├── Form groups: margin-bottom
├── Pagination: link padding
├── Dropdowns: item padding
└── Standard padding

--space-5: 1.25rem (20px)
└── Available: padding

--space-6: 1.5rem (24px)
├── Padding aliases: --padding-md
├── Gap aliases: --gap-md
├── Cards: padding
├── Modal: padding
├── Alerts: padding
├── Form groups: gaps
└── Standard gap

--space-8: 2rem (32px)
├── Padding aliases: --padding-lg
├── Gap aliases: --gap-lg
├── Large containers
└── Large spacing

--space-10: 2.5rem (40px)
├── Padding aliases: --padding-xl
└── Very large padding

--space-12: 3rem (48px)
├── Gap aliases: --gap-xl
├── Section gaps
└── Page-level spacing

--space-16: 4rem (64px)
└── Available: hero spacing

--space-20: 5rem (80px)
└── Available: section spacing

--space-24: 6rem (96px)
└── Available: large layout
```

### Named Semantic Aliases
```
--padding-xs: var(--space-2)
--padding-sm: var(--space-4) → Buttons, Inputs, Small containers
--padding-md: var(--space-6) → Cards, Modals, Standard containers
--padding-lg: var(--space-8) → Large containers
--padding-xl: var(--space-10) → Extra large containers

--gap-xs: var(--space-2) → Tight flex/grid gaps
--gap-sm: var(--space-4) → Button groups, badge rows
--gap-md: var(--space-6) → Grid default, card grids
--gap-lg: var(--space-8) → Section gaps
--gap-xl: var(--space-12) → Large layout gaps

--margin-xs: var(--space-2) → Available
--margin-sm: var(--space-4) → Available
--margin-md: var(--space-6) → Available
--margin-lg: var(--space-8) → Available
--margin-xl: var(--space-12) → Available
```

---

## BORDER TOKENS - USAGE MAP

### Border Radius
```
--radius-none (0px)
└── Square corners

--radius-sm (0.25rem / 4px)
└── Available: small rounding

--radius-base (0.375rem / 6px)
└── Available: base rounding

--radius-md (0.5rem / 8px)
├── Buttons: border-radius
├── Inputs: border-radius
├── Checkboxes: border-radius
└── Small components

--radius-lg (0.75rem / 12px)
├── Cards: border-radius
├── Alerts: border-radius
├── Modals: border-radius
├── Dropdowns: border-radius
└── Large components

--radius-xl (1rem / 16px)
└── Available: extra rounded

--radius-2xl (1.5rem / 24px)
└── Available: very rounded

--radius-full (9999px)
└── Badges: pill shape
```

### Border Width
```
--border-width-0: 0
└── No border

--border-width-1: 1px
├── Cards: border
├── Tables: borders
├── Inputs: border
├── Dropdowns: border
└── Default border

--border-width-2: 2px
├── Buttons: border (all)
├── Checkboxes: border (checked)
└── Accent borders

--border-width-4: 4px
└── Available: thick accent
```

### Border Colors
```
--border-color-default
├── Cards: border
├── Inputs: border
├── Tables: borders
├── Dropdowns: border
├── Pagination: border
└── Standard border color

--border-color-light
├── Tables: row borders
├── Modal: header/footer borders
└── Subtle borders

--border-color-dark
└── Available: dark borders
```

---

## SHADOW TOKENS - USAGE MAP

```
--shadow-none
└── Reset: no shadow

--shadow-sm (0 1px 2px 0 rgba(0,0,0,0.05))
└── Available: very subtle

--shadow-base (0 1px 3px 0 rgba(0,0,0,0.1))
├── Cards: default
└── Base elevation

--shadow-md (0 4px 6px -1px rgba(0,0,0,0.1))
├── Cards: hover state
└── Medium elevation

--shadow-lg (0 10px 15px -3px rgba(0,0,0,0.1))
├── Dropdowns: shadow
└── Large elevation

--shadow-xl (0 20px 25px -5px rgba(0,0,0,0.1))
├── Modals: shadow
└── Extra large elevation

--shadow-2xl (0 25px 50px -12px rgba(0,0,0,0.25))
└── Available: maximum elevation
```

---

## Z-INDEX TOKENS - USAGE MAP

```
--z-index-hide (-1)
└── Hidden behind content

--z-index-base (0)
└── Default stacking

--z-index-docked (10)
└── Sticky elements

--z-index-dropdown (20)
└── Dropdowns

--z-index-sticky (20)
└── Sticky headers

--z-index-fixed (30)
└── Fixed positioning

--z-index-modal-backdrop (40)
├── .modal-backdrop
└── Modal overlay

--z-index-modal (50)
└── Modal content

--z-index-popover (60)
└── Popovers (available)

--z-index-tooltip (70)
└── Tooltips (available)

--z-index-notification (80)
└── Toast notifications
```

---

## MOTION TOKENS - USAGE MAP

### Durations
```
--duration-fast (100ms)
├── Hover effects
└── Micro interactions

--duration-base (200ms)
├── Button transitions
├── Link transitions
├── Input focus
├── Card transitions
└── Standard transitions

--duration-slow (300ms)
├── Modal open/close
└── Panel transitions

--duration-slower (500ms)
└── Page transitions
```

### Easing Functions
```
--easing-linear
├── Spinners: rotation
└── Continuous motion

--easing-in
└── Accelerating exits

--easing-out
└── Decelerating entrances

--easing-in-out
├── Buttons: transitions
├── Links: transitions
├── Cards: transitions
└── Default easing
```

### Composite Transitions
```
--transition-fast (all 100ms linear)
├── Hover highlights
└── Quick effects

--transition-base (all 200ms cubic-bezier(...))
├── Buttons: all transitions
├── Links: all transitions
├── Inputs: all transitions
├── Cards: transitions
└── Default transition

--transition-slow (all 300ms cubic-bezier(...))
├── Modals: transitions
└── Panel transitions
```

### Accessibility
```
@media (prefers-reduced-motion: reduce)
└── Animation duration: 0.01ms (all elements)

@media (prefers-contrast: more)
├── Border width: increased
└── Focus ring width: increased
```

---

## BREAKPOINT TOKENS - USAGE MAP

```
--breakpoint-sm (640px)
└── Available

--breakpoint-md (768px)
├── Mobile/tablet breakpoint
├── Card padding adjustment
├── Button width adjustment
└── Heading size reduction

--breakpoint-lg (1024px)
├── Tablet/desktop breakpoint
├── Card padding adjustment
└── Layout optimization

--breakpoint-xl (1280px)
└── Available

--breakpoint-2xl (1536px)
└── Available

--breakpoint-3xl (1920px)
└── Available
```

---

## COMPONENT MIXINS - USAGE MAP

```
@mixin focus-ring()
├── .btn:focus
├── input:focus
├── *:focus-visible
└── All interactive elements

@mixin disabled-state()
├── .btn:disabled
├── input:disabled
└── All disabled elements

@mixin button-base()
├── .btn
└── button

@mixin card-base()
├── .card
└── [class*="card"]

@mixin input-base()
├── input
├── textarea
├── select
└── .form-control
```

---

## SUMMARY

**Total Tokens Applied: 137+**

### Most Used Tokens:
1. `--color-primary-navy` - Navy blue (brand primary)
2. `--color-primary-green` - Bright green (focus, hover)
3. `--color-neutral-gray-800` - Dark gray (text)
4. `--font-family-primary` - Outfit (everywhere)
5. `--font-size-base` - 1rem (standard)
6. `--space-6` / `--padding-md` - 24px (standard padding)
7. `--transition-base` - 200ms transitions
8. `--focus-ring-color` - Focus styling (universal)

### Least Used Tokens:
- `--color-secondary-yellow` - Defined but not actively used
- `--opacity-hover` - Defined but alternate approach used
- `--font-weight-light` - Defined but rarely used
- `--radius-full` - Used only for badges
- Margin tokens - Defined but mostly unused

---

**Last Updated:** 2026-09-07  
**Status:** Current & Complete
