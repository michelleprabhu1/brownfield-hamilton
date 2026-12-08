import { Injectable } from '@angular/core';
import { CrossSiteRequestForgeryService, CSRFResponse } from '@spartacus/core';
import { defer, Observable } from 'rxjs';

/**
 * Makes the CSRF fetch per-site.
 *
 * Spartacus builds `csrfToken$` once in the AuthService constructor (app startup) and
 * caches it with shareReplay — evaluating the CSRF URL BEFORE the active base site is
 * known. With per-site client ids that would freeze `/csrf` to whichever client_id was
 * resolved at that first, possibly-premature, moment.
 *
 * Wrapping the request in `defer()` moves the URL evaluation to SUBSCRIBE time (by which
 * point the active site is resolved), so DynamicAuthConfigService.getCsrfEndpoint()
 * returns the correct per-site client_id on every call, not just the first one.
 */
@Injectable({ providedIn: 'root' })
export class SiteAwareCsrfService extends CrossSiteRequestForgeryService {
  override getCsrfToken(): Observable<CSRFResponse> {
    return defer(() =>
      this.http.get<CSRFResponse>(this.authConfigService.getCsrfEndpoint(), {
        withCredentials: true,
      })
    );
  }
}
