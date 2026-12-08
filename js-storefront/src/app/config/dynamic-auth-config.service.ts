import { Injectable } from '@angular/core';
import { AuthConfig, AuthConfigService, OccConfig, WindowRef } from '@spartacus/core';
import { environment } from '../../environments/environment';
import { getBaseSiteFromUrl, getSiteContext } from './site-context.config';

/**
 * Dynamic Auth Config Service
 *
 * Extends Spartacus AuthConfigService to provide site-specific OAuth client IDs
 * and dynamic redirectUri that includes the active baseSite.
 *
 * baseSite is resolved synchronously from the URL on every call (not from
 * BaseSiteService.getActive(), which is async and hasn't necessarily emitted
 * the real site yet when the login flow fires its first CSRF/OAuth request).
 */
@Injectable({ providedIn: 'root' })
export class DynamicAuthConfigService extends AuthConfigService {
  constructor(
    authConfig: AuthConfig,
    occConfig: OccConfig,
    private windowRef: WindowRef
  ) {
    super(authConfig, occConfig);
  }

  private getCurrentBaseSite(): string {
    const url = this.windowRef.isBrowser() ? (this.windowRef.location?.href || '') : '';
    return getBaseSiteFromUrl(url);
  }

  /**
   * Override to return site-specific OAuth client ID
   */
  override getClientId(): string {
    return getSiteContext(this.getCurrentBaseSite()).oAuthClientId;
  }

  /**
   * Override to append site-specific client_id to CSRF endpoint
   */
  override getCsrfEndpoint(): string {
    const clientId = getSiteContext(this.getCurrentBaseSite()).oAuthClientId;
    return `${environment.BASEURL}/authorizationserver/csrf?client_id=${clientId}`;
  }

  /**
   * Override to return dynamic redirectUri with current baseSite
   * Use relative path instead of absolute URL to stay within SPA routing context
   */
  override getOAuthLibConfig(): any {
    const baseConfig = super.getOAuthLibConfig();
    return {
      ...baseConfig,
      redirectUri: `${environment.ORIGIN}/${this.getCurrentBaseSite()}`,
    };
  }
}
