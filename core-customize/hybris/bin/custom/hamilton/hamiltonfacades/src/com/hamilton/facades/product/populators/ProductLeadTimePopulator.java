package com.hamilton.facades.product.populators;

import de.hybris.platform.converters.Populator;
import de.hybris.platform.commercefacades.product.data.ProductData;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.servicelayer.dto.converter.ConversionException;

import org.apache.commons.lang3.StringUtils;

/**
 * PDP EPIC (US_064) - "As a buyer, I want an info icon next to the quantity field to show
 * expected lead time, so I know when to expect the product before I order."
 *
 * See {@code hamiltoncore-items.xml}'s {@code Product.leadTime} attribute comment for the full
 * rationale: a single, freeform, localized attribute added directly to {@link ProductModel}
 * (mirroring the {@code quoteOnly} precedent from the Product Comparison EPIC) rather than
 * re-implementing any part of the earlier, fully-reverted PDP EPIC.
 *
 * Wired into the singular {@code productBasicPopulator} bean (not the {@code productBasicPopulatorList}
 * alias, which is only consulted for explicit {@code ProductOption.BASIC} requests and never by the
 * default/FULL product conversion path used by the PDP and OCC) - see hamiltonfacades-spring.xml's
 * {@code productLeadTimePopulator} bean / {@code hamiltonProductBasicPopulator}. BASIC-level population
 * (rather than PRICE/GALLERY/etc.) was chosen for the same reason as {@code ProductQuoteOnlyPopulator}:
 * {@code leadTime} is a plain product attribute, not price- or media-derived.
 *
 * Deliberately does NOT default to a placeholder string when the underlying attribute is unset -
 * {@link ProductData#getLeadTime()} is left {@code null}/blank in that case. This is required by
 * the story's second acceptance criterion: "Given a product with no configured lead time, when
 * the tooltip is opened, then it degrades gracefully (e.g. no tooltip or a 'contact us' fallback)
 * rather than showing broken/blank content" - the frontend can only tell "not configured" apart
 * from "configured but empty" if this populator passes the real null/blank value through
 * unmodified, rather than substituting a default (contrast with {@code ProductQuoteOnlyPopulator},
 * where defaulting to {@code Boolean.FALSE} is the correct, story-required behaviour instead).
 */
public class ProductLeadTimePopulator implements Populator<ProductModel, ProductData>
{
	@Override
	public void populate(final ProductModel source, final ProductData target) throws ConversionException
	{
		final String leadTime = source.getLeadTime();
		target.setLeadTime(StringUtils.isBlank(leadTime) ? null : leadTime);
	}
}
