/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.dto.ErpTaxRequestData;
import com.hamilton.core.externaltax.dto.ErpTaxRequestLineData;

import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.order.AbstractOrderModel;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;


/**
 * Builds the outbound {@link ErpTaxRequestData} payload from a cart/order.
 * <p>
 * Shared by both {@link MockErpTaxLookupService} and {@link CpiErpTaxLookupService} so the two only differ in
 * how they turn a request into a response (locally computed vs. an actual SAP CPI call) - not in how the
 * request is assembled from the order. Deliberately reads only what an actual SAP CPI tax-determination request
 * would need (order/currency/pricing-mode header plus per-entry product/quantity/net-amount lines and the
 * shipping net amount); it does not consult local {@code ProductTaxGroup}/{@code TaxRow} data, since real
 * ERP-side tax determination is external to Commerce by design.
 */
public class ErpTaxRequestBuilder
{
	/**
	 * Builds the outbound tax request for the given order.
	 *
	 * @param order
	 *           the cart/order to build the request for
	 * @return the assembled request payload
	 */
	public ErpTaxRequestData buildRequest(final AbstractOrderModel order)
	{
		final ErpTaxRequestData request = new ErpTaxRequestData();
		request.setOrderCode(order.getCode());
		request.setCurrencyIsoCode(order.getCurrency() != null ? order.getCurrency().getIsocode() : null);
		request.setNetPrices(Boolean.TRUE.equals(order.getNet()));
		request.setDeliveryCountryIsoCode(
				order.getDeliveryAddress() != null && order.getDeliveryAddress().getCountry() != null
						? order.getDeliveryAddress().getCountry().getIsocode()
						: null);
		request.setShippingNetAmount(
				order.getDeliveryCost() != null ? BigDecimal.valueOf(order.getDeliveryCost()) : BigDecimal.ZERO);

		final List<ErpTaxRequestLineData> lineItems = new ArrayList<>();
		if (order.getEntries() != null)
		{
			for (final AbstractOrderEntryModel entry : order.getEntries())
			{
				final ErpTaxRequestLineData line = new ErpTaxRequestLineData();
				line.setEntryNumber(entry.getEntryNumber() != null ? entry.getEntryNumber() : 0);
				line.setProductCode(entry.getProduct() != null ? entry.getProduct().getCode() : null);
				line.setQuantity(entry.getQuantity() != null ? BigDecimal.valueOf(entry.getQuantity()) : BigDecimal.ZERO);
				line.setNetAmount(entry.getTotalPrice() != null ? BigDecimal.valueOf(entry.getTotalPrice()) : BigDecimal.ZERO);
				lineItems.add(line);
			}
		}
		request.setLineItems(lineItems);

		return request;
	}

	/**
	 * Convenience used by lookup implementations to build a stable pseudo tax-code, e.g. for logging or as a
	 * deterministic mock value, from a country + rate combination.
	 */
	protected String buildTaxCode(final String countryIsoCode, final BigDecimal ratePercentage)
	{
		return Objects.toString(countryIsoCode, "XX") + "-VAT-" + ratePercentage.stripTrailingZeros().toPlainString();
	}
}
