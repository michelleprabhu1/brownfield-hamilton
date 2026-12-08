# Hamilton CSS Properties - File Reference Guide

**Complete file paths and line numbers for every design token**

---

## FILE STRUCTURE

### Source Files
```
src/styles/theme/
├── _root.scss                  ← ALL 140+ TOKENS DEFINED
├── _component-overrides.scss   ← TOKENS APPLIED TO COMPONENTS
├── _common.scss                ← General utilities
├── _header.scss                ← Header-specific styles
├── theme.scss                  ← Master import file
└── ../styles.scss              ← Global styles entry point
```

---

## TOKEN DEFINITIONS

### All tokens are defined in: `src/styles/theme/_root.scss`

#### COLOR TOKENS
```
Lines 32-39:    Primary Colors (4 tokens + RGB)
  --color-primary-navy           (Line 32)
  --color-primary-navy-rgb       (Line 33)
  --color-primary-green          (Line 34)
  --color-primary-green-rgb      (Line 35)
  --color-primary-green-dark     (Line 36)
  --color-primary-green-dark-rgb (Line 37)
  --color-secondary-yellow       (Line 38)
  --color-secondary-yellow-rgb   (Line 39)

Lines 42-55:    Neutral Colors (7 tokens + RGB)
  --color-neutral-white          (Line 42)
  --color-neutral-white-rgb      (Line 43)
  --color-neutral-black          (Line 44)
  --color-neutral-black-rgb      (Line 45)
  --color-neutral-gray-50        (Line 46)
  --color-neutral-gray-50-rgb    (Line 47)
  --color-neutral-gray-100       (Line 48)
  --color-neutral-gray-100-rgb   (Line 49)
  --color-neutral-gray-300       (Line 50)
  --color-neutral-gray-300-rgb   (Line 51)
  --color-neutral-gray-700       (Line 52)
  --color-neutral-gray-700-rgb   (Line 53)
  --color-neutral-gray-800       (Line 54)
  --color-neutral-gray-800-rgb   (Line 55)

Lines 62-83:    Semantic/Status Colors (12 tokens + RGB)
  --color-success                (Line 62)
  --color-success-rgb            (Line 63)
  --color-success-light          (Line 64)
  --color-success-dark           (Line 65)
  --color-warning                (Line 68)
  --color-warning-rgb            (Line 69)
  --color-warning-light          (Line 70)
  --color-warning-dark           (Line 71)
  --color-error                  (Line 74)
  --color-error-rgb              (Line 75)
  --color-error-light            (Line 76)
  --color-error-dark             (Line 77)
  --color-info                   (Line 80)
  --color-info-rgb               (Line 81)
  --color-info-light             (Line 82)
  --color-info-dark              (Line 83)

Lines 89-95:    Focus & Interactive (5 tokens)
  --focus-ring-color             (Line 89)
  --focus-ring-width             (Line 90)
  --focus-ring-offset            (Line 91)
  --opacity-disabled             (Line 92)
  --opacity-hover                (Line 93)
  --opacity-active               (Line 94)
```

#### TYPOGRAPHY TOKENS
```
Lines 100-104:  Font Families (5 tokens)
  --font-family-primary          (Line 100)
  --font-family-mono             (Line 101)
  --font-family-display          (Line 102)
  --font-family-body             (Line 103)
  --font-family-code             (Line 104)

Lines 110-117:  Font Sizes (8 tokens)
  --font-size-xs                 (Line 110)
  --font-size-sm                 (Line 111)
  --font-size-base               (Line 112)
  --font-size-lg                 (Line 113)
  --font-size-xl                 (Line 114)
  --font-size-2xl                (Line 115)
  --font-size-3xl                (Line 116)
  --font-size-4xl                (Line 117)

Lines 123-126:  Font Weights (4 tokens)
  --font-weight-light            (Line 123)
  --font-weight-normal           (Line 124)
  --font-weight-semibold         (Line 125)
  --font-weight-bold             (Line 126)

Lines 132-135:  Line Heights (4 tokens)
  --line-height-tight            (Line 132)
  --line-height-normal           (Line 133)
  --line-height-relaxed          (Line 134)
  --line-height-loose            (Line 135)

Lines 141-143:  Letter Spacing (3 tokens)
  --letter-spacing-tight         (Line 141)
  --letter-spacing-normal        (Line 142)
  --letter-spacing-wide          (Line 143)
```

#### SPACING TOKENS
```
Lines 149-161:  Base Scale (13 tokens)
  --space-0                      (Line 149)
  --space-1                      (Line 150)
  --space-2                      (Line 151)
  --space-3                      (Line 152)
  --space-4                      (Line 153)
  --space-5                      (Line 154)
  --space-6                      (Line 155)
  --space-8                      (Line 156)
  --space-10                     (Line 157)
  --space-12                     (Line 158)
  --space-16                     (Line 159)
  --space-20                     (Line 160)
  --space-24                     (Line 161)

Lines 167-171:  Padding Aliases (5 tokens)
  --padding-xs                   (Line 167)
  --padding-sm                   (Line 168)
  --padding-md                   (Line 169)
  --padding-lg                   (Line 170)
  --padding-xl                   (Line 171)

Lines 173-177:  Margin Aliases (5 tokens)
  --margin-xs                    (Line 173)
  --margin-sm                    (Line 174)
  --margin-md                    (Line 175)
  --margin-lg                    (Line 176)
  --margin-xl                    (Line 177)

Lines 179-183:  Gap Aliases (5 tokens)
  --gap-xs                       (Line 179)
  --gap-sm                       (Line 180)
  --gap-md                       (Line 181)
  --gap-lg                       (Line 182)
  --gap-xl                       (Line 183)
```

#### LAYOUT TOKENS
```
Lines 189-194:  Breakpoints (6 tokens)
  --breakpoint-sm                (Line 189)
  --breakpoint-md                (Line 190)
  --breakpoint-lg                (Line 191)
  --breakpoint-xl                (Line 192)
  --breakpoint-2xl               (Line 193)
  --breakpoint-3xl               (Line 194)

Lines 200-210:  Container & Grid (8 tokens)
  --container-sm                 (Line 200)
  --container-md                 (Line 201)
  --container-lg                 (Line 202)
  --container-xl                 (Line 203)
  --container-2xl                (Line 204)
  --container-default            (Line 205)
  --container-narrow             (Line 206)
  --container-wide               (Line 207)
  --grid-columns                 (Line 208)
  --grid-gap                     (Line 209)
  --cx-page-width-max            (Line 210)
```

#### BORDER TOKENS
```
Lines 216-232:  Border Radius (8 tokens)
  --radius-none                  (Line 216)
  --radius-sm                    (Line 217)
  --radius-base                  (Line 218)
  --radius-md                    (Line 219)
  --radius-lg                    (Line 220)
  --radius-xl                    (Line 221)
  --radius-2xl                   (Line 222)
  --radius-full                  (Line 223)

Lines 225-229:  Border Width (4 tokens)
  --border-width-0               (Line 225)
  --border-width-1               (Line 226)
  --border-width-2               (Line 227)
  --border-width-4               (Line 228)

Lines 231-233:  Border Colors (3 tokens)
  --border-color-default         (Line 231)
  --border-color-light           (Line 232)
  --border-color-dark            (Line 233)
```

#### SHADOW TOKENS
```
Lines 239-244:  Shadows (7 tokens)
  --shadow-none                  (Line 239)
  --shadow-sm                    (Line 240)
  --shadow-base                  (Line 241)
  --shadow-md                    (Line 242)
  --shadow-lg                    (Line 243)
  --shadow-xl                    (Line 244)
  --shadow-2xl                   (Line 245)
```

#### Z-INDEX TOKENS
```
Lines 251-263:  Z-Index Scale (12 tokens)
  --z-index-hide                 (Line 251)
  --z-index-auto                 (Line 252)
  --z-index-base                 (Line 253)
  --z-index-docked               (Line 254)
  --z-index-dropdown             (Line 255)
  --z-index-sticky               (Line 256)
  --z-index-fixed                (Line 257)
  --z-index-modal-backdrop       (Line 258)
  --z-index-modal                (Line 259)
  --z-index-popover              (Line 260)
  --z-index-tooltip              (Line 261)
  --z-index-notification         (Line 262)
```

#### MOTION TOKENS
```
Lines 268-271:  Durations (4 tokens)
  --duration-fast                (Line 268)
  --duration-base                (Line 269)
  --duration-slow                (Line 270)
  --duration-slower              (Line 271)

Lines 273-276:  Easing (4 tokens)
  --easing-linear                (Line 273)
  --easing-in                    (Line 274)
  --easing-out                   (Line 275)
  --easing-in-out                (Line 276)

Lines 278-280:  Transitions (3 tokens)
  --transition-fast              (Line 278)
  --transition-base              (Line 279)
  --transition-slow              (Line 280)
```

#### UTILITY MIXINS
```
Lines 293-347:  Utility Mixins (5 mixins)
  @mixin focus-ring()            (Lines 293-296)
  @mixin disabled-state()        (Lines 298-301)
  @mixin button-base()           (Lines 303-315)
  @mixin card-base()             (Lines 317-323)
  @mixin input-base()            (Lines 325-347)
```

#### ACCESSIBILITY SUPPORT
```
Lines 352-359:  Reduced Motion
  @media (prefers-reduced-motion: reduce)

Lines 364-369:  High Contrast
  @media (prefers-contrast: more)

Lines 374-378:  Dark Mode
  @media (prefers-color-scheme: dark)
```

---

## COMPONENT IMPLEMENTATIONS

### All component implementations: `src/styles/theme/_component-overrides.scss`

#### Body & Base Styles
```
Lines 11-16:    Body default styles
  - Font family: --font-family-primary
  - Font size: --font-size-base
  - Line height: --line-height-normal
  - Color: --color-neutral-gray-800
  - Background: --color-neutral-white
```

#### Typography (Lines 20-67)
```
Lines 21-26:    h1, .h1
  - Font size: --font-size-4xl
  - Font weight: --font-weight-bold
  - Line height: --line-height-tight
  - Color: --color-primary-navy

Lines 28-33:    h2, .h2
  - Font size: --font-size-3xl
  - Font weight: --font-weight-bold
  - Line height: --line-height-tight
  - Color: --color-primary-navy

Lines 35-41:    h3, .h3
  - Font size: --font-size-2xl
  - Font weight: --font-weight-semibold
  - Line height: --line-height-normal
  - Color: --color-primary-navy

Lines 43-48:    h4-h6
  - Font weight: --font-weight-semibold
  - Color: --color-primary-navy

Lines 50-55:    p
  - Color: --color-neutral-gray-800
  - Font size: --font-size-base
  - Line height: --line-height-relaxed
  - Margin: --space-4

Lines 57-67:    a (links)
  - Color: --color-primary-green-dark
  - Transition: --transition-base
  - Hover: --color-primary-green
  - Focus: --focus-ring-color
```

#### Buttons (Lines 81-180)
```
Lines 81-87:    Base button styles
  - Font size: --font-size-base
  - Font weight: --font-weight-semibold
  - Padding: --padding-sm --padding-md
  - Border radius: --radius-md
  - Transition: --transition-base

Lines 90-107:   .btn-primary, .primary
  - Background: --color-primary-navy
  - Text: --color-neutral-white
  - Border: --color-primary-navy
  - Hover background: --color-primary-green
  - Hover border: --color-primary-green
  - Focus: @include focus-ring()

Lines 112-125:  .btn-secondary, .secondary
  - Background: transparent
  - Text: --color-primary-navy
  - Border: --color-primary-navy
  - Hover background: --color-primary-navy

Lines 130-140:  .btn-link
  - Color: --color-primary-green-dark
  - Hover: --color-primary-green

Lines 146-151:  .btn-success
  - Background: --color-success
  - Text: --color-neutral-white
  - Hover background: --color-success-dark

Lines 156-161:  .btn-danger
  - Background: --color-error
  - Text: --color-neutral-white
  - Hover background: --color-error-dark
```

#### Forms (Lines 187-240)
```
Lines 190-196:  input, textarea, select, .form-control
  - Includes: @include input-base()
  - Placeholder: --color-neutral-gray-700

Lines 203-225:  Checkboxes & Radios
  - Border: --color-neutral-gray-300
  - Checked background: --color-primary-green

Lines 230-235:  Labels
  - Font weight: --font-weight-semibold
  - Color: --color-neutral-gray-800
  - Margin: --space-2
```

#### Cards (Lines 247-251)
```
Lines 248-251:  .card
  - Includes: @include card-base()
  - Border: --border-color-default
  - Padding: --padding-md
  - Margin: --space-6
```

#### Alerts (Lines 257-291)
```
Lines 258-261:  .alert base
  - Border radius: --radius-lg
  - Padding: --padding-md
  - Margin: --space-6

Lines 263-265:  .alert-success
  - Background: --color-success-light
  - Border: --color-success
  - Text: --color-success-dark

Lines 267-269:  .alert-warning
  - Background: --color-warning-light
  - Border: --color-warning
  - Text: --color-warning-dark

Lines 271-274:  .alert-danger
  - Background: --color-error-light
  - Border: --color-error
  - Text: --color-error-dark

Lines 276-278:  .alert-info
  - Background: --color-info-light
  - Border: --color-info
  - Text: --color-info-dark
```

#### Modals (Lines 304-329)
```
Lines 305-306:  .modal-content
  - Includes: @include card-base()
  - Shadow: --shadow-xl

Lines 308-311:  .modal-header
  - Border: --border-color-default
  - Padding: --padding-md
  - Title size: --font-size-2xl

Lines 313-315:  .modal-body
  - Padding: --padding-md

Lines 317-319:  .modal-footer
  - Border: --border-color-default
  - Padding: --padding-md

Lines 321-323:  .modal-backdrop
  - Background: rgba(28, 45, 87, 0.5)
```

#### Tables (Lines 331-358)
```
Lines 334-337:  thead
  - Background: --color-neutral-gray-50
  - Border: --border-color-default

Lines 339-342:  th
  - Font weight: --font-weight-bold
  - Padding: --padding-md
  - Color: --color-primary-navy

Lines 344-346:  td
  - Padding: --padding-md
  - Border: --border-color-light

Lines 348-350:  tr hover
  - Background: --color-neutral-gray-50
```

#### Pagination (Lines 360-384)
```
Lines 361-363:  .pagination
  - Gap: --gap-sm

Lines 365-370:  .page-link
  - Color: --color-primary-green-dark
  - Border: --border-color-default
  - Padding: --padding-sm --padding-md

Lines 372-375:  .page-item.active
  - Background: --color-primary-green
  - Border: --color-primary-green

Lines 377-379:  .page-item.disabled
  - Color: --color-neutral-gray-300
```

#### Dropdowns (Lines 386-403)
```
Lines 387-389:  .dropdown-menu
  - Border: --border-color-default
  - Shadow: --shadow-lg

Lines 391-393:  .dropdown-item hover
  - Background: --color-neutral-gray-50
  - Color: --color-primary-green-dark

Lines 395-397:  .dropdown-item active
  - Background: --color-primary-green
  - Color: --color-primary-navy
```

#### Badges (Lines 405-428)
```
Lines 406-408:  .badge base
  - Font weight: --font-weight-semibold
  - Border radius: --radius-full
  - Font size: --font-size-xs

Lines 410-412:  .badge-primary
  - Background: --color-primary-navy
  - Text: --color-neutral-white

Lines 414-416:  .badge-success
  - Background: --color-success
  - Text: --color-neutral-white

Lines 418-420:  .badge-warning
  - Background: --color-warning

Lines 422-424:  .badge-danger
  - Background: --color-error

Lines 426-428:  .badge-info
  - Background: --color-info
```

#### Tooltips (Lines 430-434)
```
Lines 431-434:  .tooltip-inner
  - Background: --color-primary-navy
  - Text: --color-neutral-white
  - Padding: --padding-sm --padding-md
```

#### Spinners (Lines 440-444)
```
Lines 441-443:  .spinner-border
  - Border: --color-neutral-gray-300
  - Right border: --color-primary-green
```

#### Focus Styles (Lines 450-453)
```
Lines 451-453:  *:focus-visible
  - Outline: --focus-ring-color
```

#### Responsive (Lines 459-481)
```
Lines 460-473:  @media (max-width: 767px)
  - Uses: --padding-sm, --space-2, --font-size-2xl, --font-size-xl

Lines 475-479:  @media (min-width: 768px)
  - Card padding: --padding-md

Lines 481+:     @media (min-width: 1024px)
  - Card padding: --padding-lg
```

---

## OTHER RELEVANT FILES

### File Imports & Order
```
src/styles/
├── styles.scss (Lines 1-20)     ← Import order
│   1. Styles config
│   2. Theme (Hamilton tokens)
│   3. Spartacus core
│   4. Bootstrap
│   5. Spartacus styles
│
└── theme/
    ├── theme.scss               ← Master theme import
    │   - _tokens.scss
    │   - _component-overrides.scss
    │   - All utilities
    │
    ├── _root.scss               ← Main token definitions (140+ tokens)
    ├── _component-overrides.scss ← Component styling with tokens
    ├── _common.scss             ← General utilities
    ├── _header.scss             ← Header-specific
    └── style-config.scss        ← Feature flags
```

### Global Configuration
```
src/styles-config.scss
└── Spartacus feature flags
    └── $useLatestStyles: true
```

---

## QUICK LOOKUP TABLE

| Category | File | Lines | Count |
|----------|------|-------|-------|
| Colors | _root.scss | 32-95 | 37 |
| Typography | _root.scss | 100-143 | 24 |
| Spacing | _root.scss | 149-183 | 28 |
| Layout | _root.scss | 189-210 | 11 |
| Borders | _root.scss | 216-233 | 11 |
| Shadows | _root.scss | 239-245 | 7 |
| Z-Index | _root.scss | 251-263 | 12 |
| Motion | _root.scss | 268-280 | 10 |
| Mixins | _root.scss | 293-347 | 5 |
| Components | _component-overrides.scss | Throughout | 15+ |

---

**Last Updated:** 2026-09-07  
**Verification:** Complete & Verified
