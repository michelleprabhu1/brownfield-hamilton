import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActiveCartFacade } from '@spartacus/cart/base/root';
import { OccEndpointsService } from '@spartacus/core';
import { UserIdService } from '@spartacus/core';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

/**
 * Checkout EPIC (US_132 / US_135) - thin wrapper around the two custom Hamilton OCC endpoints
 * declared in hamilton-checkout-occ-config.ts, backed by HamiltonoccController.java.
 *
 * Resolves the current userId (via UserIdService, the standard Spartacus source for the
 * "current" value - "current" for an anonymous/guest checkout, or the real customer id when
 * logged in) and cartId (via ActiveCartFacade) itself, so calling components don't need to
 * know about either.
 *
 * NEEDS VERIFICATION: `OccEndpointsService.buildUrl(endpointKey, { urlParams: {...} })` is the
 * commonly documented Spartacus signature for resolving a registered endpoint template with
 * `${userId}`/`${cartId}` placeholders (matches the pattern already confirmed in
 * site-aware-occ-endpoints.service.ts's `buildUrl` override), but the exact `DynamicAttributes`
 * shape could not be cross-checked against real `@spartacus/core` node_modules in this sandbox.
 */
@Injectable({ providedIn: 'root' })
export class HamiltonCheckoutApiService {
  constructor(
    protected http: HttpClient,
    protected occEndpoints: OccEndpointsService,
    protected userIdService: UserIdService,
    protected activeCartFacade: ActiveCartFacade
  ) {}

  /** US_135 - persist the buyer-entered extra order-confirmation email recipients on the cart. */
  setAdditionalConfirmationEmails(additionalConfirmationEmails: string): Observable<void> {
    return this.withUserAndCartId((userId, cartId) => {
      const url = this.occEndpoints.buildUrl('hamiltonConfirmationEmails', {
        urlParams: { userId, cartId },
      });
      return this.http.patch<void>(url, { additionalConfirmationEmails });
    });
  }

  /** US_132 - copy the cart's current shipping/delivery address onto the billing address. */
  useShippingAddressForBilling(): Observable<void> {
    return this.withUserAndCartId((userId, cartId) => {
      const url = this.occEndpoints.buildUrl('hamiltonBillingSameAsShipping', {
        urlParams: { userId, cartId },
      });
      return this.http.post<void>(url, {});
    });
  }

  private withUserAndCartId(
    fn: (userId: string, cartId: string) => Observable<void>
  ): Observable<void> {
    return this.userIdService.getUserId().pipe(
      take(1),
      switchMap((userId) =>
        this.activeCartFacade.getActiveCartId().pipe(
          take(1),
          switchMap((cartId) => fn(userId, cartId))
        )
      )
    );
  }
}
