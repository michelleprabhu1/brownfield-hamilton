/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.ErpTaxLookupService;
import com.hamilton.core.externaltax.dto.ErpTaxLineData;
import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.platform.commerceservices.externaltax.CalculateExternalTaxesStrategy;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.externaltax.ExternalTaxDocument;
import de.hybris.platform.util.TaxValue;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.apache.log4j.Logger;


/**
 * Hamilton's real-time {@link CalculateExternalTaxesStrategy}, sourcing tax values from the ERP (D365, via SAP
 * CPI) instead of Commerce's local tax setup.
 * <p>
 * Delegates the actual lookup to {@link ErpTaxLookupService} (bean {@code erpTaxLookupService}, currently
 * routed to {@link MockErpTaxLookupService} - see {@link HamiltonErpTaxLookupServiceSwitch}) and converts the
 * resulting {@link ErpTaxResponseData} into the {@link ExternalTaxDocument}/{@link TaxValue} shape the platform's
 * External Tax framework expects, matching the pattern shown in the OOTB testsrc example
 * {@code MockCalculateExternalTaxesStrategy}.
 * <p>
 * Only reached at all once {@code decideExternalTaxesStrategy} (wired to the pre-existing
 * {@code AcceleratorDetermineExternalTaxStrategy}) has already confirmed net pricing plus a resolved delivery
 * mode/address for the order, and once the OOTB {@code calculateExternalTaxes} switch on
 * {@code commerceCartCalculationStrategy} has been overridden to {@code true} for Hamilton - both wired in
 * {@code hamiltoncore-spring.xml}.
 */
public class HamiltonCalculateExternalTaxesStrategy implements CalculateExternalTaxesStrategy
{
	private static final Logger LOG = Logger.getLogger(HamiltonCalculateExternalTaxesStrategy.class);

	private ErpTaxLookupService erpTaxLookupService;

	@Override
	public ExternalTaxDocument calculateExternalTaxes(final AbstractOrderModel abstractOrder)
	{
		if (abstractOrder == null)
		{
			throw new IllegalStateException("Order is null. Cannot apply external tax to it.");
		}

		final String currencyIsoCode = abstractOrder.getCurrency() == null ? "USD" : abstractOrder.getCurrency().getIsocode();
		final ExternalTaxDocument externalDocument = new ExternalTaxDocument();

		final ErpTaxResponseData erpResponse = getErpTaxLookupService().getTaxes(abstractOrder);

		final Map<Integer, ErpTaxLineData> taxesByEntryNumber = new HashMap<>();
		if (erpResponse.getEntryTaxes() != null)
		{
			for (final ErpTaxLineData line : erpResponse.getEntryTaxes())
			{
				if (line.getEntryNumber() != null)
				{
					taxesByEntryNumber.put(line.getEntryNumber(), line);
				}
			}
		}

		final List<AbstractOrderEntryModel> entries = abstractOrder.getEntries();
		for (int i = 0; entries != null && i < entries.size(); i++)
		{
			final AbstractOrderEntryModel entry = entries.get(i);
			final Integer entryNumber = entry.getEntryNumber() != null ? entry.getEntryNumber() : Integer.valueOf(i);
			final ErpTaxLineData erpLine = taxesByEntryNumber.get(entryNumber);

			if (erpLine == null)
			{
				LOG.warn("HamiltonCalculateExternalTaxesStrategy: ERP tax response for order [" + abstractOrder.getCode()
						+ "] had no tax line for entry [" + entryNumber + "] - applying zero tax for this entry.");
			}

			final double taxAmount = erpLine != null && erpLine.getTaxAmount() != null ? erpLine.getTaxAmount().doubleValue() : 0.0D;
			final String taxCode = erpLine != null && erpLine.getTaxCode() != null ? erpLine.getTaxCode() : "ERP-TAX-UNKNOWN";
			final String lineCurrency = erpLine != null && erpLine.getCurrencyIsoCode() != null ? erpLine.getCurrencyIsoCode()
					: currencyIsoCode;

			externalDocument.setTaxesForOrderEntry(entryNumber.intValue(),
					new TaxValue(taxCode, taxAmount, true, taxAmount, lineCurrency));
		}

		final ErpTaxLineData shippingTax = erpResponse.getShippingTax();
		final double shippingTaxAmount = shippingTax != null && shippingTax.getTaxAmount() != null
				? shippingTax.getTaxAmount().doubleValue() : 0.0D;
		final String shippingTaxCode = shippingTax != null && shippingTax.getTaxCode() != null ? shippingTax.getTaxCode()
				: "ERP-TAX-UNKNOWN";
		final String shippingCurrency = shippingTax != null && shippingTax.getCurrencyIsoCode() != null
				? shippingTax.getCurrencyIsoCode() : currencyIsoCode;

		externalDocument.setShippingCostTaxes(new TaxValue(shippingTaxCode, shippingTaxAmount, true, shippingTaxAmount, shippingCurrency));

		return externalDocument;
	}

	public ErpTaxLookupService getErpTaxLookupService()
	{
		return erpTaxLookupService;
	}

	public void setErpTaxLookupService(final ErpTaxLookupService erpTaxLookupService)
	{
		this.erpTaxLookupService = erpTaxLookupService;
	}
}
