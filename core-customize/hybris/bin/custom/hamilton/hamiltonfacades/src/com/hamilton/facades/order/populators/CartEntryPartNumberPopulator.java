package com.hamilton.facades.order.populators;

import de.hybris.platform.converters.Populator;
import de.hybris.platform.commercefacades.order.data.OrderEntryData;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.servicelayer.dto.converter.ConversionException;
import org.apache.commons.lang3.StringUtils;

/**
 * Cart EPIC (US_123) - "As a buyer, I want to see the part number ... for each cart line".
 *
 * Replaces the former {@code CartEntryErpPricingPopulator}, which sourced this same partNumber
 * field alongside several ERP-backed pricing/availability fields (listPrice, contractPrice,
 * contractPricingApplied, availableQuantity, warehouseIsoCode) via the mock ERP Price/Inventory
 * integration (the now-removed {@code hamiltonerpintegration} extension). That integration and
 * populator have been reverted per explicit request; this class is a minimal, ERP-independent
 * replacement carrying forward only the part-number responsibility, which never actually depended
 * on the ERP call - it is sourced from {@code Product.code} (this project's existing SKU/part-number
 * identifier - no separate partNumber attribute exists on Product; NEEDS PO CONFIRMATION if a
 * distinct manufacturer part number, different from the internal product code, is required
 * instead).
 *
 * Wired into the {@code orderEntryConverter} populator chain - see hamiltonfacades-spring.xml's
 * {@code cartEntryPartNumberPopulator} bean / {@code hamiltonOrderEntryConverter}.
 *
 * NEEDS PO CONFIRMATION: US_129's contract-vs-list pricing and availability requirement (previously
 * backed by the same reverted ERP populator) no longer has any implementation - re-scope against a
 * real (non-mock) pricing/inventory source, or reconsider whether OOTB OrderEntryData.basePrice
 * already satisfies US_123's own "list price" column, once that decision is made. See
 * hamilton/checkout/OOTB-COVERAGE-NOTES.md's US_138 section for the same note from the checkout
 * side.
 */
public class CartEntryPartNumberPopulator implements Populator<AbstractOrderEntryModel, OrderEntryData>
{
	@Override
	public void populate(final AbstractOrderEntryModel source, final OrderEntryData target) throws ConversionException
	{
		if (source.getProduct() == null || StringUtils.isBlank(source.getProduct().getCode()))
		{
			return;
		}

		target.setPartNumber(source.getProduct().getCode());
	}
}
