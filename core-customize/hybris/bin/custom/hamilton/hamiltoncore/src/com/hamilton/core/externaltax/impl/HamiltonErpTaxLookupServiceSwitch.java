/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.ErpTaxLookupService;
import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.servicelayer.config.ConfigurationService;


/**
 * Runtime switch between the mock and real real-time ERP tax lookup, so the two can be swapped without any
 * Spring rewiring or redeploy.
 * <p>
 * This is the {@code erpTaxLookupService} bean actually injected into
 * {@link HamiltonCalculateExternalTaxesStrategy}. It re-checks {@code hamilton.erp.tax.cpi.enabled} via
 * {@link ConfigurationService} on every call (rather than resolving the delegate once at startup), so the flag
 * is toggleable live from HAC without a restart - the same reasoning that ruled out a Spring
 * {@code <alias name="${...}">}-based placeholder pattern, which this codebase does not use anywhere else and
 * which would require a restart to pick up a changed target bean.
 */
public class HamiltonErpTaxLookupServiceSwitch implements ErpTaxLookupService
{
	protected static final String CPI_ENABLED_KEY = "hamilton.erp.tax.cpi.enabled";

	private ErpTaxLookupService mockErpTaxLookupService;
	private ErpTaxLookupService cpiErpTaxLookupService;
	private ConfigurationService configurationService;

	@Override
	public ErpTaxResponseData getTaxes(final AbstractOrderModel order)
	{
		final boolean cpiEnabled = getConfigurationService().getConfiguration().getBoolean(CPI_ENABLED_KEY, false);
		return (cpiEnabled ? getCpiErpTaxLookupService() : getMockErpTaxLookupService()).getTaxes(order);
	}

	public ErpTaxLookupService getMockErpTaxLookupService()
	{
		return mockErpTaxLookupService;
	}

	public void setMockErpTaxLookupService(final ErpTaxLookupService mockErpTaxLookupService)
	{
		this.mockErpTaxLookupService = mockErpTaxLookupService;
	}

	public ErpTaxLookupService getCpiErpTaxLookupService()
	{
		return cpiErpTaxLookupService;
	}

	public void setCpiErpTaxLookupService(final ErpTaxLookupService cpiErpTaxLookupService)
	{
		this.cpiErpTaxLookupService = cpiErpTaxLookupService;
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
