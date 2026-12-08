import { inject } from '@angular/core';
import { BaseSiteService } from '@spartacus/core';
import { defaultB2bOccConfig } from '@spartacus/setup';
import { take, map } from 'rxjs/operators';
import { getChannelForSite, DEFAULT_SITE_KEY } from './site-context.config';

/**
 * Factory function to conditionally provide B2B OCC configuration
 * Only returns B2B config if the current site channel is B2B
 * 
 * Usage in providers array:
 * provideConfig(conditionalB2bOccConfigFactory())
 */
export function conditionalB2bOccConfigFactory() {
  const baseSiteService = inject(BaseSiteService);
  
  // Try to get active baseSite, fallback to default
  let baseSite = DEFAULT_SITE_KEY;
  
  baseSiteService.getActive().pipe(take(1)).subscribe({
    next: (site) => {
      if (site) {
        baseSite = site;
      }
    }
  });

  const channel = getChannelForSite(baseSite);
  
  console.log('[Conditional B2B Config] BaseSite:', baseSite, 'Channel:', channel);
  
  // Only return B2B config if channel is B2B
  if (channel === 'B2B') {
    console.log('[Conditional B2B Config] ✓ Loading B2B OCC configuration');
    return defaultB2bOccConfig;
  } else {
    console.log('[Conditional B2B Config] ✗ Skipping B2B OCC configuration (B2C site)');
    return {};  // Return empty config for B2C sites
  }
}
