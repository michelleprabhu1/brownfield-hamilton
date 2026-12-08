/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;


/**
 * Outbound real-time tax request sent to the ERP (D365, via SAP CPI) for a single cart/order.
 * <p>
 * Mirrors what an actual SAP CPI "tax determination" request payload would carry at the header level - enough
 * for D365 to resolve jurisdiction (via {@link #deliveryCountryIsoCode}) and apply net/gross pricing
 * consistently with what Commerce already computed. See {@link com.hamilton.core.externaltax.ErpTaxLookupService}
 * for how this is consumed and {@link com.hamilton.core.externaltax.impl.ErpTaxRequestBuilder} for how this is
 * built from an order.
 */
public class ErpTaxRequestData implements Serializable
{
	private String orderCode;
	private String currencyIsoCode;
	private boolean netPrices;
	private String deliveryCountryIsoCode;
	private List<ErpTaxRequestLineData> lineItems;
	private BigDecimal shippingNetAmount;

	public String getOrderCode()
	{
		return orderCode;
	}

	public void setOrderCode(final String orderCode)
	{
		this.orderCode = orderCode;
	}

	public String getCurrencyIsoCode()
	{
		return currencyIsoCode;
	}

	public void setCurrencyIsoCode(final String currencyIsoCode)
	{
		this.currencyIsoCode = currencyIsoCode;
	}

	public boolean isNetPrices()
	{
		return netPrices;
	}

	public void setNetPrices(final boolean netPrices)
	{
		this.netPrices = netPrices;
	}

	public String getDeliveryCountryIsoCode()
	{
		return deliveryCountryIsoCode;
	}

	public void setDeliveryCountryIsoCode(final String deliveryCountryIsoCode)
	{
		this.deliveryCountryIsoCode = deliveryCountryIsoCode;
	}

	public List<ErpTaxRequestLineData> getLineItems()
	{
		return lineItems;
	}

	public void setLineItems(final List<ErpTaxRequestLineData> lineItems)
	{
		this.lineItems = lineItems;
	}

	public BigDecimal getShippingNetAmount()
	{
		return shippingNetAmount;
	}

	public void setShippingNetAmount(final BigDecimal shippingNetAmount)
	{
		this.shippingNetAmount = shippingNetAmount;
	}
}
