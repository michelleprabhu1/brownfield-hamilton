/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.dto;

import java.io.Serializable;
import java.math.BigDecimal;


/**
 * One tax line of the inbound real-time tax response from the ERP (D365, via SAP CPI).
 * <p>
 * Represents either an order-entry tax line ({@link #entryNumber} set) or the shipping/delivery-cost tax line
 * ({@link #entryNumber} left {@code null}). See {@link com.hamilton.core.externaltax.dto.ErpTaxResponseData}
 * for how these are aggregated and {@link com.hamilton.core.externaltax.ErpTaxLookupService} for how this is
 * produced.
 */
public class ErpTaxLineData implements Serializable
{
	private Integer entryNumber;
	private String productCode;
	private String taxCode;
	private BigDecimal taxRatePercentage;
	private BigDecimal taxAmount;
	private String currencyIsoCode;

	public Integer getEntryNumber()
	{
		return entryNumber;
	}

	public void setEntryNumber(final Integer entryNumber)
	{
		this.entryNumber = entryNumber;
	}

	public String getProductCode()
	{
		return productCode;
	}

	public void setProductCode(final String productCode)
	{
		this.productCode = productCode;
	}

	public String getTaxCode()
	{
		return taxCode;
	}

	public void setTaxCode(final String taxCode)
	{
		this.taxCode = taxCode;
	}

	public BigDecimal getTaxRatePercentage()
	{
		return taxRatePercentage;
	}

	public void setTaxRatePercentage(final BigDecimal taxRatePercentage)
	{
		this.taxRatePercentage = taxRatePercentage;
	}

	public BigDecimal getTaxAmount()
	{
		return taxAmount;
	}

	public void setTaxAmount(final BigDecimal taxAmount)
	{
		this.taxAmount = taxAmount;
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
