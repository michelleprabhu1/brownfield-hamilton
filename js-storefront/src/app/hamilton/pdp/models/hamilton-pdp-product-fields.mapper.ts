import { Product } from '@spartacus/core';

/**
 * PDP EPIC (US_064) - normalized view of Hamilton's custom PDP product fields, mapped from the
 * raw `Product` object (see `./hamilton-product-pdp-fields.model.ts` for the underlying
 * `Product.leadTime` type augmentation).
 */
export interface HamiltonPdpCustomFields {
  /** Freeform expected-lead-time text, or `null` when the product has none configured. */
  leadTime: string | null;
}

/**
 * Maps a `Product`'s raw `leadTime` field to `HamiltonPdpCustomFields`, treating an empty/blank
 * string the same as the "unset" `null`/`undefined` case the backend populator itself uses
 * (`ProductLeadTimePopulator` graceful degradation - see the model file's class comment).
 */
export function mapHamiltonPdpCustomFields(product: Product | null | undefined): HamiltonPdpCustomFields {
  const leadTime = product?.leadTime?.trim();

  return {
    leadTime: leadTime ? leadTime : null,
  };
}
