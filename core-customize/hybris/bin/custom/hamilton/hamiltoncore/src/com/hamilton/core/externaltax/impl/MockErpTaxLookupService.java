/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.ErpTaxLookupService;
import com.hamilton.core.externaltax.dto.ErpTaxLineData;
import com.hamilton.core.externaltax.dto.ErpTaxRequestData;
import com.hamilton.core.externaltax.dto.ErpTaxRequestLineData;
import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.servicelayer.config.ConfigurationService;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.apache.log4j.Logger;


/**
 * Deterministic stand-in for the real SAP CPI / D365 real-time tax call.
 * <p>
 * NEEDS PO/INTEGRATION-TEAM CONFIRMATION: this applies a single flat rate
 * ({@code hamilton.erp.tax.mock.standardratepercentage}, default 19 i.e. German standard VAT) to every line and
 * to shipping, regardless of product tax classification or destination country - real D365 tax determination
 * would apply per-product/per-jurisdiction rates and possibly customer-specific exemptions, none of which this
 * mock attempts to reproduce. This exists purely so the External Tax framework wiring
 * ({@link HamiltonCalculateExternalTaxesStrategy}, {@code commerceCartCalculationStrategy}) can be built,
 * exercised and tested end-to-end today, and swapped for {@link CpiErpTaxLookupService} later via
 * {@link HamiltonErpTaxLookupServiceSwitch} - see {@code hamilton.erp.tax.cpi.enabled} in project.properties -
 * without any further structural change.
 */
public class MockErpTaxLookupService extends ErpTaxRequestBuilder implements ErpTaxLookupService
{
	private static final Logger LOG = Logger.getLogger(MockErpTaxLookupService.class);

	private static final String STANDARD_RATE_PERCENTAGE_KEY = "hamilton.erp.tax.mock.standardratepercentage";
	private static final BigDecimal DEFAULT_STANDARD_RATE_PERCENTAGE = BigDecimal.valueOf(19);

	private ConfigurationService configurationService;

	@Override
	public ErpTaxResponseData getTaxes(final AbstractOrderModel order)
	{
		final ErpTaxRequestData request = buildRequest(order);
		final BigDecimal ratePercentage = getStandardRatePercentage();

		LOG.info("MockErpTaxLookupService: returning MOCKED tax values for order [" + request.getOrderCode()
				+ "] at a flat rate of " + ratePercentage + "% - no real ERP/CPI call was made.");

		final ErpTaxResponseData response = new ErpTaxResponseData();
		response.setCurrencyIsoCode(request.getCurrencyIsoCode());

		final List<ErpTaxLineData> entryTaxes = new ArrayList<>();
		for (final ErpTaxRequestLineData line : request.getLineItems())
		{
			entryTaxes.add(buildTaxLine(line.getEntryNumber(), line.getProductCode(), line.getNetAmount(), ratePercentage,
					request.getCurrencyIsoCode(), request.getDeliveryCountryIsoCode()));
		}
		response.setEntryTaxes(entryTaxes);

		if (request.getShippingNetAmount() != null && request.getShippingNetAmount().signum() > 0)
		{
			response.setShippingTax(buildTaxLine(null, null, request.getShippingNetAmount(), ratePercentage,
					request.getCurrencyIsoCode(), request.getDeliveryCountryIsoCode()));
		}

		return response;
	}

	protected ErpTaxLineData buildTaxLine(final Integer entryNumber, final String productCode, final BigDecimal netAmount,
			final BigDecimal ratePercentage, final String currencyIsoCode, final String countryIsoCode)
	{
		final ErpTaxLineData taxLine = new ErpTaxLineData();
		taxLine.setEntryNumber(entryNumber);
		taxLine.setProductCode(productCode);
		taxLine.setTaxCode(buildTaxCode(countryIsoCode, ratePercentage));
		taxLine.setTaxRatePercentage(ratePercentage);
		taxLine.setTaxAmount(netAmount.multiply(ratePercentage)
				.divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP));
		taxLine.setCurrencyIsoCode(currencyIsoCode);
		return taxLine;
	}

	protected BigDecimal getStandardRatePercentage()
	{
		final String configured = getConfigurationService().getConfiguration().getString(STANDARD_RATE_PERCENTAGE_KEY, null);
		if (configured == null || configured.isBlank())
		{
			return DEFAULT_STANDARD_RATE_PERCENTAGE;
		}
		try
		{
			return new BigDecimal(configured.trim());
		}
		catch (final NumberFormatException e)
		{
			LOG.warn("MockErpTaxLookupService: invalid value [" + configured + "] configured for " + STANDARD_RATE_PERCENTAGE_KEY
					+ ", falling back to default " + DEFAULT_STANDARD_RATE_PERCENTAGE + "%.", e);
			return DEFAULT_STANDARD_RATE_PERCENTAGE;
		}
	}

	public ConfigurationService getConfigurationService()
	{
		return configurationService;
	}

	public void setConfigurationService(final ConfigurationService configurationService)
	{
		this.configurationService = configurationService;
	}
}
