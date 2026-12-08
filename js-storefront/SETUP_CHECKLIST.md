# Quick Setup Checklist - Scroll-Aware Header

Copy and paste this checklist into your tasks or use as a step-by-step guide.

## ✅ Implementation Steps

### Step 1: Directive is Ready
- [x] File created: `src/app/hamilton/directives/smart-cx-header.directive.ts`
- [x] Directive targets: `cx-header` and `#cx-header` elements
- [x] Includes: SSR safety (`isPlatformBrowser`), performance optimization (`NgZone`)

### Step 2: CSS Styles are Ready
- [x] File created: `src/styles/scroll-aware-header.scss`
- [x] Includes: Sticky positioning, z-index stacking, GPU acceleration
- [x] Prevents layout shift and content overlap

### Step 3: Import Directive in Your App

**Choose ONE of these options:**

#### Option A: Standalone App (Recommended)
In your main component or `app.config.ts`:

```typescript
import { SmartCxHeaderDirective } from './hamilton/directives/smart-cx-header.directive';

// In your component
@Component({
  imports: [SmartCxHeaderDirective, ...],
  // ...
})

// OR in app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [SmartCxHeaderDirective, ...],
};
```

**Status**: [ ] Done

#### Option B: NgModule App
In your `app.module.ts`:

```typescript
import { SmartCxHeaderDirective } from './hamilton/directives/smart-cx-header.directive';

@NgModule({
  imports: [SmartCxHeaderDirective, ...],
})
```

**Status**: [ ] Done

### Step 4: Import CSS Styles

In your global `styles.scss` or `app.component.scss`:

```scss
@import 'styles/scroll-aware-header.scss';
```

**Status**: [ ] Done

### Step 5: Test the Implementation

1. **Start your dev server**:
   ```bash
   npm start
   ```

2. **Test scroll behavior**:
   - [ ] Refresh page → Header visible at top
   - [ ] Scroll down → Header slides up smoothly
   - [ ] Scroll up → Header slides down smoothly
   - [ ] Scroll to very top (Y=0) → Header is fully visible
   - [ ] Rapid scroll → No flickering

3. **Check browser console**:
   - [ ] No errors related to "SmartCxHeaderDirective"
   - [ ] No layout shift warnings

4. **Mobile testing** (if applicable):
   - [ ] iOS Safari → Smooth scroll interaction
   - [ ] Android Chrome → Smooth scroll interaction

**Status**: [ ] All tests passed

### Step 6: Optional Customizations

- [ ] Adjust transition speed (edit `smart-cx-header.directive.ts` line 65)
- [ ] Change z-index stacking (edit line 63)
- [ ] Add scroll threshold (see integration guide)
- [ ] Write e2e tests with Playwright

### Step 7: Deployment

- [ ] Run production build: `npm run build`
- [ ] Verify no build errors
- [ ] Deploy to staging
- [ ] Final QA on staging
- [ ] Deploy to production

---

## 📋 Files Reference

| File | Purpose |
|------|---------|
| `src/app/hamilton/directives/smart-cx-header.directive.ts` | Core scroll-aware header logic |
| `src/styles/scroll-aware-header.scss` | CSS layout adjustments |
| `SCROLL_AWARE_HEADER_INTEGRATION.md` | Full integration documentation |
| `src/app/app.config.example.ts` | Example standalone app configuration |
| `src/app/hamilton/directives/smart-cx-header.directive.spec.ts` | Unit tests |

---

## 🚀 What's Included

✅ **Performance Optimized**
- Passive scroll listeners (non-blocking)
- NgZone optimization (outside Change Detection)
- GPU acceleration (transform + will-change)

✅ **SSR Safe**
- isPlatformBrowser check
- No server-side errors
- Safe for Node.js rendering

✅ **Non-Invasive**
- Auto-hooks to existing `cx-header` element
- No markup changes required
- Works with Spartacus out-of-the-box

✅ **Smooth Animation**
- 0.3s transition duration
- CSS transform (no layout thrashing)
- Responsive to rapid scrolling

---

## ❓ Need Help?

- See **SCROLL_AWARE_HEADER_INTEGRATION.md** for detailed documentation
- See **smart-cx-header.directive.spec.ts** for test examples
- See **smart-cx-header.directive.ts** for inline code comments

---

**Ready to go!** Follow the steps above and your Spartacus header will smoothly hide/show on scroll. 🎉
