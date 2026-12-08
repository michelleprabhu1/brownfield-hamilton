/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.dto;

import java.io.Serializable;
import java.math.BigDecimal;


/**
 * One order-entry line of the outbound real-time tax request sent to the ERP (D365, via SAP CPI).
 * <p>
 * Mirrors what an actual SAP CPI "tax determination" request payload would carry for a single cart/order
 * line - enough for D365 to resolve jurisdiction, product tax classification and any customer-specific
 * exemptions on its side. See {@link com.hamilton.core.externaltax.ErpTaxLookupService} for how this is
 * consumed.
 */
public class ErpTaxRequestLineData implements Serializable
{
	private int entryNumber;
	private String productCode;
	private BigDecimal quantity;
	private BigDecimal netAmount;

	public int getEntryNumber()
	{
		return entryNumber;
	}

	public void setEntryNumber(final int entryNumber)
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

	public BigDecimal getQuantity()
	{
		return quantity;
	}

	public void setQuantity(final BigDecimal quantity)
	{
		this.quantity = quantity;
	}

	public BigDecimal getNetAmount()
	{
		return netAmount;
	}

	public void setNetAmount(final BigDecimal netAmount)
	{
		this.netAmount = netAmount;
	}
}
