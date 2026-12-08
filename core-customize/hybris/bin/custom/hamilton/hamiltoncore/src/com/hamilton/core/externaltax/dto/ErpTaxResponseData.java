/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.dto;

import java.io.Serializable;
import java.util.List;


/**
 * Inbound real-time tax response from the ERP (D365, via SAP CPI) for a single cart/order.
 * <p>
 * Consumed by {@link com.hamilton.core.externaltax.impl.HamiltonCalculateExternalTaxesStrategy}, which maps
 * {@link #entryTaxes} and {@link #shippingTax} onto the platform's {@code ExternalTaxDocument} /
 * {@code TaxValue} model that the External Tax framework expects.
 */
public class ErpTaxResponseData implements Serializable
{
	private List<ErpTaxLineData> entryTaxes;
	private ErpTaxLineData shippingTax;
	private String currencyIsoCode;

	public List<ErpTaxLineData> getEntryTaxes()
	{
		return entryTaxes;
	}

	public void setEntryTaxes(final List<ErpTaxLineData> entryTaxes)
	{
		this.entryTaxes = entryTaxes;
	}

	public ErpTaxLineData getShippingTax()
	{
		return shippingTax;
	}

	public void setShippingTax(final ErpTaxLineData shippingTax)
	{
		this.shippingTax = shippingTax;
	}

	public String getCurrencyIsoCode()
	{
		return currencyIsoCode;
	}

	public void setCurrencyIsoCode(final String currencyIsoCode)
	{
		this.currencyIsoCode = currencyIsoCode;
	}
}
