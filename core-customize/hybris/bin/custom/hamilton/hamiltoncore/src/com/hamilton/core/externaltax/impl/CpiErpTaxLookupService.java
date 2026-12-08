/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.ErpTaxLookupService;
import com.hamilton.core.externaltax.dto.ErpTaxRequestData;
import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.platform.apiregistryservices.model.ConsumedDestinationModel;
import de.hybris.platform.apiregistryservices.services.DestinationService;
import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.servicelayer.config.ConfigurationService;

import de.hybris.platform.outboundservices.client.IntegrationRestTemplateFactory;

import org.apache.log4j.Logger;
import org.springframework.http.HttpEntity;
import org.springframework.web.client.RestOperations;


/**
 * Real SAP CPI-backed implementation of {@link ErpTaxLookupService}, calling out to Microsoft D365 through SAP
 * CPI using the platform's Integration Extension Pack ({@code destinationService} /
 * {@code integrationRestTemplateFactory}) - the same building blocks already used for the outbound
 * order-export leg (see {@code sapIntegration.impex}).
 * <p>
 * NEEDS INTEGRATION-TEAM CONFIRMATION (same status as the order-export destination in
 * {@code sapIntegration.impex}): the {@code cpiTaxLookupDestination-hamilton} {@code ConsumedDestination} this
 * bean resolves is currently left {@code active=false} with a non-resolvable {@code .invalid} placeholder URL
 * and a fake {@code clientId}/no {@code clientSecret}. Calling this service before the integration team supplies
 * real endpoint + credential values will therefore always fail loudly (by design - see the same
 * "fail loud, not silently point at nothing real" rationale documented in {@code sapIntegration.impex}), rather
 * than silently returning wrong tax data. Until then, {@code hamilton.erp.tax.cpi.enabled} must stay
 * {@code false} so {@link HamiltonErpTaxLookupServiceSwitch} keeps routing to
 * {@link MockErpTaxLookupService} instead.
 */
public class CpiErpTaxLookupService extends ErpTaxRequestBuilder implements ErpTaxLookupService
{
	private static final Logger LOG = Logger.getLogger(CpiErpTaxLookupService.class);

	protected static final String DESTINATION_ID_KEY = "hamilton.erp.tax.cpi.destination.id";
	protected static final String DESTINATION_TARGET_ID_KEY = "hamilton.erp.tax.cpi.destinationtarget.id";
	protected static final String DEFAULT_DESTINATION_ID = "cpiTaxLookupDestination-hamilton";
	protected static final String DEFAULT_DESTINATION_TARGET_ID = "cpiTaxLookup-hamilton";

	private DestinationService<ConsumedDestinationModel> destinationService;
	private IntegrationRestTemplateFactory integrationRestTemplateFactory;
	private ConfigurationService configurationService;

	@Override
	public ErpTaxResponseData getTaxes(final AbstractOrderModel order)
	{
		final ErpTaxRequestData request = buildRequest(order);

		final String destinationId = getConfigurationService().getConfiguration().getString(DESTINATION_ID_KEY,
				DEFAULT_DESTINATION_ID);
		final String destinationTargetId = getConfigurationService().getConfiguration().getString(DESTINATION_TARGET_ID_KEY,
				DEFAULT_DESTINATION_TARGET_ID);

		final ConsumedDestinationModel destination = getDestinationService()
				.getDestinationByIdAndByDestinationTargetId(destinationId, destinationTargetId);

		if (destination == null || !destination.isActive())
		{
			throw new IllegalStateException(
					"CpiErpTaxLookupService: CPI tax-lookup destination [" + destinationId + "/" + destinationTargetId
							+ "] is missing or inactive. The integration team must supply the real CPI endpoint URL and "
							+ "OAuth2 credentials (see sapIntegration.impex) and activate the destination before "
							+ "hamilton.erp.tax.cpi.enabled can be turned on.");
		}

		final RestOperations restOperations = getIntegrationRestTemplateFactory().create(destination);

		LOG.info("CpiErpTaxLookupService: calling SAP CPI tax-determination endpoint for order [" + request.getOrderCode()
				+ "] via destination [" + destinationId + "].");

		final ErpTaxResponseData response = restOperations.postForObject(destination.getUrl(),
				new HttpEntity<>(request), ErpTaxResponseData.class);

		if (response == null)
		{
			throw new IllegalStateException(
					"CpiErpTaxLookupService: SAP CPI tax-determination endpoint returned no body for order ["
							+ request.getOrderCode() + "].");
		}

		return response;
	}

	public DestinationService<ConsumedDestinationModel> getDestinationService()
	{
		return destinationService;
	}

	public void setDestinationService(final DestinationService<ConsumedDestinationModel> destinationService)
	{
		this.destinationService = destinationService;
	}

	public IntegrationRestTemplateFactory getIntegrationRestTemplateFactory()
	{
		return integrationRestTemplateFactory;
	}

	public void setIntegrationRestTemplateFactory(final IntegrationRestTemplateFactory integrationRestTemplateFactory)
	{
		this.integrationRestTemplateFactory = integrationRestTemplateFactory;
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
