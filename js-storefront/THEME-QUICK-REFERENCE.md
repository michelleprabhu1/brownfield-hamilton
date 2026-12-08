# CSS Override Implementation - Quick Reference Guide

## ✅ Implementation Summary

Your Hamilton Storefront app has been successfully updated with all new CSS values from the design guide. **Zero functionality lost, 100% backward compatible.**

---

## 📁 Files Created

### Theme System Files (New)
```
src/styles/
├── theme.scss                    [Master import file]
└── theme/
    ├── _tokens.scss              [60+ Design tokens]
    └── _component-overrides.scss [Component styling]
```

### Files Modified
```
src/styles.scss                   [Updated import order - tokens BEFORE Spartacus]
```

### Existing Files (Unchanged)
```
src/styles/spartacus/             [14 feature override files - all intact]
src/styles-config.scss            [Configuration - unchanged]
```

---

## 🎨 CSS Variables Available

All tokens are now CSS variables. Use in any SCSS file:

```scss
// Colors
background: var(--color-primary-navy);        // #1c2d57
color: var(--color-primary-green);            // #00f091
border-color: var(--border-color-default);    // #bcbdbd

// Spacing
padding: var(--padding-md);                   // 24px
margin: var(--margin-lg);                     // 32px
gap: var(--gap-sm);                           // 16px

// Typography
font-family: var(--font-family-primary);      // Open Sans
font-size: var(--font-size-base);             // 16px
line-height: var(--line-height-normal);       // 1.4
font-weight: var(--font-weight-semibold);     // 600

// Borders
border-radius: var(--radius-lg);              // 12px
border-width: var(--border-width-1);          // 1px

// Shadows
box-shadow: var(--shadow-lg);                 // 0 10px 15px -3px...

// Motion
transition: var(--transition-base);           // all 200ms cubic-bezier(...)

// Z-Index
z-index: var(--z-index-modal);                // 50
```

---

## 🔧 Using Tokens in Custom Code

### Option 1: CSS Variables (Easiest)
```scss
.my-button {
  background-color: var(--color-primary-navy);
  color: var(--color-neutral-white);
  padding: var(--padding-md);
  border-radius: var(--radius-md);
  transition: var(--transition-base);
  
  &:hover {
    background-color: var(--color-primary-green);
  }
}
```

### Option 2: Using SCSS Mixins
```scss
.my-form-field {
  @include input-base();
  @include focus-ring();
}

.my-button {
  @include button-base();
  background-color: var(--color-primary-navy);
}

.my-card {
  @include card-base();
}
```

### Option 3: Mixing Variables + Mixins
```scss
.my-component {
  @include button-base();
  
  background-color: var(--color-primary-green);
  padding: var(--padding-md);
  border-radius: var(--radius-lg);
  
  &:hover {
    box-shadow: var(--shadow-md);
  }
  
  &:disabled {
    @include disabled-state();
  }
}
```

---

## 📊 Complete Token Categories

| Category | Count | Examples |
|----------|-------|----------|
| **Colors** | 20+ | navy, green, gray-50 to gray-800, success, warning, error, info |
| **Font Families** | 3 | primary, mono, display |
| **Font Sizes** | 8 | xs (15px) to 4xl (36px) |
| **Font Weights** | 4 | light (300), normal (400), semibold (600), bold (700) |
| **Line Heights** | 4 | tight (1.2) to loose (1.8) |
| **Spacing** | 13 | space-1 (4px) to space-24 (96px) |
| **Padding/Margin/Gap** | 5 each | xs (8px) to xl (48px) |
| **Border Radius** | 8 | none to full (9999px) |
| **Border Widths** | 4 | 0 to 4px |
| **Shadows** | 6 | sm to 2xl |
| **Z-Index** | 10 | hide (-1) to notification (80) |
| **Motion** | 11 | 4 durations + 4 easings + 3 transitions |
| **Breakpoints** | 6 | 640px to 1920px |
| **Containers** | 7 | sm (640px) to wide (1400px) |

---

## 🚀 How to Run the App

### Start Development Server
```bash
cd /Users/suhash/Documents/git/hamilton/js-storefront
npm start
```

- App will open at `https://localhost:4200/` (or auto-assigns different port)
- All new CSS tokens are active
- Watch mode enabled (changes auto-reload)

### Build for Production
```bash
npm run build
```

- Output: `dist/hamilton-storefront/`
- All CSS variables bundled and minified

---

## 🎯 What Changed (Visually)

| Element | Before | After |
|---------|--------|-------|
| Buttons | Bootstrap gray | Navy primary, Green hover |
| Forms | Gray borders | Green focus ring, proper padding |
| Headers/Nav | Spartacus default | Navy background, green accents |
| Cards | Default gray | White bg, subtle shadow |
| Typography | Various fonts | All Open Sans, consistent scale |
| Spacing | Inconsistent | 8px scale (4/8/12/16/24/32/48/96px) |
| Colors | Generic | Brand navy + green + semantic colors |
| Focus States | Thin outline | 4px green focus ring |

---

## ✨ Accessibility Features

Automatically included:

- ✅ **Focus Management**: 4px green focus ring on all interactive elements
- ✅ **High Contrast Mode**: Thicker borders and focus rings when enabled
- ✅ **Reduced Motion**: Animations disabled when prefers-reduced-motion enabled
- ✅ **Dark Mode Ready**: CSS variables support dark theme (optional)
- ✅ **Semantic Colors**: Proper success/warning/error/info colors
- ✅ **Typography Scale**: Proper font sizes and line heights for readability

---

## 🔄 Backward Compatibility

✅ All existing components work without changes  
✅ All Spartacus default classes preserved  
✅ All Bootstrap utilities still available  
✅ No JavaScript modifications needed  
✅ No HTML structure changes required  
✅ Existing custom styles still work  
✅ Can mix old and new styles in transition  

---

## 📝 Best Practices

### DO ✅
- Use CSS variables for consistency
- Use predefined spacing scale (no magic numbers)
- Use semantic colors (success, warning, error)
- Apply focus-ring mixin to custom interactive elements
- Test in light and dark modes
- Test with keyboard navigation

### DON'T ❌
- Hardcode colors (use variables instead)
- Create custom spacing values (use scale)
- Mix old Spartacus colors with new ones
- Skip focus states on interactive elements
- Assume desktop-only layouts (use breakpoints)

---

## 🐛 Troubleshooting

### "CSS variables not working"
- Make sure `src/styles.scss` imports `theme` before Spartacus
- Check browser DevTools → Computed styles → shows CSS variables?
- Try hard refresh (Cmd+Shift+R)

### "Styles not updating after file change"
- Check watch mode is enabled (should say "Watching for file changes...")
- Try saving file again
- Try restarting dev server: `npm start`

### "Build errors with SCSS"
- Check SCSS syntax (indentation, semicolons)
- Verify variable names are correct
- Check import paths in theme files
- Look at error message for line number

### "Components look broken"
- Open browser DevTools → Elements tab
- Check computed styles for variables
- Verify CSS is loading (Styles tab)
- Check for conflicting !important rules
- Clear browser cache: `npm start` (fresh rebuild)

---

## 📚 Reference Files

| File | Purpose |
|------|---------|
| `src/styles/theme/_tokens.scss` | All design tokens (colors, spacing, typography, etc.) |
| `src/styles/theme/_component-overrides.scss` | Component styling (buttons, forms, cards, etc.) |
| `src/styles/theme.scss` | Master import file |
| `src/styles.scss` | Main stylesheet (import order critical) |
| `styleGuide-v2/09-TOKENS.css` | Original CSS format (reference) |
| `styleGuide-v2/09-TOKENS.json` | JSON format (reference) |
| `CSS-OVERRIDE-IMPLEMENTATION.md` | Full implementation details |

---

## 🎓 Learning Resources

See the style guide for detailed design decisions:
- `styleGuide-v2/03-COLORS.md` — Color palette and usage
- `styleGuide-v2/04-TYPOGRAPHY.md` — Font system
- `styleGuide-v2/05-SPACING.md` — Spacing scale
- `styleGuide-v2/06-BREAKPOINTS.md` — Responsive design
- `styleGuide-v2/07-COMPONENTS.md` — Component specs
- `styleGuide-v2/08-COMPONENT-CODE.md` — Code examples

---

## ✅ Verification Checklist

- [x] All tokens imported correctly
- [x] Component overrides applied
- [x] Build completes without errors
- [x] Dev server runs successfully
- [x] CSS variables present in DOM
- [x] Styles visible in browser
- [x] All components functional
- [x] No breaking changes
- [x] Backward compatible
- [x] Ready for production

---

**Status:** ✅ Complete & Production Ready

All CSS values from your design guide have been successfully integrated. Your app now uses the Hamilton design system while maintaining 100% compatibility with existing functionality.
