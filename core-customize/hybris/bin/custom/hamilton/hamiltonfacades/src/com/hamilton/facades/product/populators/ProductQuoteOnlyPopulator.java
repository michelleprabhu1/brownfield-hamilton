package com.hamilton.facades.product.populators;

import de.hybris.platform.converters.Populator;
import de.hybris.platform.commercefacades.product.data.ProductData;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.servicelayer.dto.converter.ConversionException;

/**
 * Product Comparison EPIC (US_120) - "As a buyer, I want each compared product to show Add to
 * Cart if it is directly purchasable, or Request Quote if it is quote-only".
 *
 * See {@code hamiltoncore-items.xml}'s {@code Product.quoteOnly} attribute comment for the full
 * rationale: US_120's stated dependency, US_065 (a PDP "purchase action" story), does not exist
 * anywhere in this codebase or the source spreadsheet. Rather than block this story on an
 * unresolvable dependency, this populator exposes a minimal standalone {@code quoteOnly} flag
 * straight from {@link ProductModel} onto {@link ProductData}, giving the Spartacus compare page
 * (US_120) the smallest possible signal needed to branch its per-column purchase action.
 *
 * Wired into the singular {@code productBasicPopulator} bean (not the {@code productBasicPopulatorList}
 * alias, which is only consulted for explicit {@code ProductOption.BASIC} requests and never by the
 * default/FULL product conversion path used by the PDP and OCC) - see hamiltonfacades-spring.xml's
 * {@code productQuoteOnlyPopulator} bean / {@code hamiltonProductBasicPopulator}. BASIC-level population
 * (rather than PRICE/GALLERY/etc.) was chosen because {@code quoteOnly} is a plain product attribute,
 * not price- or media-derived.
 *
 * Defaults to {@code Boolean.FALSE} (directly purchasable) when the underlying attribute is not
 * set, so existing products with no explicit value keep today's Add to Cart behaviour rather than
 * silently becoming quote-only.
 */
public class ProductQuoteOnlyPopulator implements Populator<ProductModel, ProductData>
{
	@Override
	public void populate(final ProductModel source, final ProductData target) throws ConversionException
	{
		target.setQuoteOnly(Boolean.TRUE.equals(source.getQuoteOnly()));
	}
}
