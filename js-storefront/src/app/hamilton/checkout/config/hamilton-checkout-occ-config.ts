import { OccConfig } from '@spartacus/core';

/**
 * Checkout EPIC (US_132 / US_135) - OCC endpoint templates for
 * `HamiltonoccController`'s two custom endpoints (see
 * hamiltonocc/src/com/hamilton/occ/controllers/HamiltonoccController.java):
 *
 * - `hamiltonConfirmationEmails` -> PATCH .../carts/{cartId}/hamilton/confirmationemails (US_135)
 * - `hamiltonBillingSameAsShipping` -> POST .../carts/{cartId}/hamilton/billingaddress/samesasshipping (US_132)
 *
 * Templates follow the same "relative to users/${userId}/carts/${cartId}" convention already
 * used by SiteAwareOccEndpointsService's b2bEndpoints map (see site-aware-occ-endpoints.service.ts)
 * - OccEndpointsService prepends baseUrl/prefix/baseSiteId automatically, so only the
 * users/${userId}/carts/${cartId}/... suffix is declared here.
 *
 * NEEDS VERIFICATION: relies on the same `/{baseSiteId}/users/{userId}/carts/{cartId}/hamilton/...`
 * OCC path convention the controller itself flags as NEEDS VERIFICATION (matched against the
 * well-documented OOTB commercewebservices v2 URL convention, not against vendored
 * commercewebservices controller source, which isn't present in this checkout).
 *
 * TS2353 fix (build error): `OccEndpoints` is a Spartacus-owned interface, so
 * assigning custom endpoint keys below requires TypeScript module augmentation
 * first - Spartacus's own documented pattern for this exact situation (see
 * https://sap.github.io/spartacus-docs/type-augmentation/, "Augmenting
 * Modules"). Without this declaration, TypeScript only knows the endpoint keys
 * Spartacus itself declares on `OccEndpoints` and rejects the two custom keys
 * below as excess object-literal properties. Per that same doc, augmented
 * properties must be optional, not required.
 */
declare module '@spartacus/core' {
  interface OccEndpoints {
    hamiltonConfirmationEmails?: string;
    hamiltonBillingSameAsShipping?: string;
  }
}

export const hamiltonCheckoutOccConfig: OccConfig = {
  backend: {
    occ: {
      endpoints: {
        hamiltonConfirmationEmails: 'users/${userId}/carts/${cartId}/hamilton/confirmationemails',
        hamiltonBillingSameAsShipping:
          'users/${userId}/carts/${cartId}/hamilton/billingaddress/samesasshipping',
      },
    },
  },
};
