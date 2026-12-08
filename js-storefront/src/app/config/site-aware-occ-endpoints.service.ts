import { Injectable } from '@angular/core';
import {
  BaseOccUrlProperties,
  BaseSiteService,
  DynamicAttributes,
  OccConfig,
  OccEndpointsService,
} from '@spartacus/core';
import { getBaseSiteFromUrl, isB2BSite } from './site-context.config';

/**
 * Per-request B2B endpoint resolution — replaces the global `defaultB2bOccConfig` provider.
 *
 * `defaultB2bOccConfig` swaps user/cart/order endpoints to their `orgUsers/*` variants
 * globally and permanently for the whole app session, decided once at bootstrap from
 * whatever URL happened to be current at that moment. That forces every subsequent call
 * to these endpoints — including anonymous/background calls on B2C sites, or calls made
 * after client-side navigation to a different site — through the B2B variant regardless
 * of which site is actually active.
 *
 * This resolves the active site synchronously from the URL on every call instead, and
 * only swaps the endpoint template for the duration of that one synchronous buildUrl()
 * call, immediately reverting it afterwards.
 */
@Injectable({ providedIn: 'root' })
export class SiteAwareOccEndpointsService extends OccEndpointsService {
  protected occConfig: OccConfig;

  /** Endpoints that differ for B2B (orgUsers/*). Mirrors @spartacus/setup defaultB2bOccConfig. */
  protected readonly b2bEndpoints: Record<string, string> = {
    user: 'orgUsers/${userId}',
    addEntries: 'orgUsers/${userId}/carts/${cartId}/entries?quantity=${quantity}',
    placeOrder: 'orgUsers/${userId}/orders?fields=FULL',
    scheduleReplenishmentOrder:
      'orgUsers/${userId}/replenishmentOrders?fields=FULL,costCenter(FULL),purchaseOrderNumber,paymentType',
    reorder: 'orgUsers/${userId}/cartFromOrder?orderCode=${orderCode}',
    setDeliveryAddress: 'orgUsers/${userId}/carts/${cartId}/addresses/delivery',
  };

  constructor(config: OccConfig, baseSiteService: BaseSiteService) {
    super(config, baseSiteService);
    this.occConfig = config;
  }

  private isActiveSiteB2B(): boolean {
    if (typeof window === 'undefined') {
      return false; // SSR - default to B2C endpoints
    }
    return isB2BSite(getBaseSiteFromUrl(window.location?.href));
  }

  override buildUrl(
    endpoint: string,
    attributes?: DynamicAttributes,
    propertiesToOmit?: BaseOccUrlProperties
  ): string {
    const endpoints = this.occConfig?.backend?.occ?.endpoints as
      | Record<string, unknown>
      | undefined;
    const b2bTemplate = this.isActiveSiteB2B() ? this.b2bEndpoints[endpoint] : undefined;

    if (endpoints && b2bTemplate) {
      const saved = endpoints[endpoint];
      endpoints[endpoint] = b2bTemplate; // inject B2B variant just for this (sync) call
      try {
        return super.buildUrl(endpoint, attributes, propertiesToOmit);
      } finally {
        endpoints[endpoint] = saved; // restore B2C default immediately
      }
    }
    return super.buildUrl(endpoint, attributes, propertiesToOmit);
  }
}
