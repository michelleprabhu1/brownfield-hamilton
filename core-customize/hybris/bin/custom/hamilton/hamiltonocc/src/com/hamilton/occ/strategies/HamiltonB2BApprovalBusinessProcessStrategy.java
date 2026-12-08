/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.strategies;

import de.hybris.platform.b2b.strategies.impl.DefaultB2BApprovalBusinessProcessStrategy;
import de.hybris.platform.basecommerce.model.site.BaseSiteModel;
import de.hybris.platform.core.model.order.OrderModel;
import de.hybris.platform.site.BaseSiteService;

import org.apache.log4j.Logger;


/**
 * Skips the OOTB B2B multi-level approval workflow entirely, scoped to the "hamilton" base site only.
 * <p>
 * {@code DefaultB2BCreateOrderFromCartStrategy.createB2BBusinessProcess} looks up a
 * {@code BusinessProcessStrategy} by matching the order's status code against each candidate
 * strategy's {@code processName}. For every order left in {@code CREATED} status after placement -
 * which is every hamilton B2B order, since cost-center/approval gating is bypassed for this site (see
 * {@link com.hamilton.occ.validators.HamiltonB2BPlaceOrderCartValidator} and
 * {@link com.hamilton.occ.interceptors.HamiltonCartDefaultPaymentTypePrepareInterceptor}) - the
 * accelerator-configured strategy (see the {@code b2bApprovalBusinessProcessStrategy} alias in
 * {@code b2bacceleratorservices-spring.xml}, {@code processCode="accApproval"}) starts a
 * {@code B2BApprovalProcessModel} business process based on the static {@code accApproval} process
 * definition.
 * <p>
 * In this environment that static process definition is not present in the live process-engine cache
 * (confirmed via {@code processDefinitionFactory.getAllProcessDefinitionsNames()}), so every order
 * placement fails immediately after order creation with
 * {@code NoSuchProcessDefinitionException: No process definition known by name 'accApproval'.} Beyond
 * just fixing that failure, starting a real approval workflow for hamilton would also contradict the
 * site's whole premise of bypassing cost-center/approval gating in the first place - an order that
 * enters an approval workflow is by definition not "auto-approved".
 * <p>
 * Scoped narrowly on purpose: only skips process creation when the current base site is "hamilton".
 * Every other site keeps the exact inherited (accelerator-configured) approval-workflow behavior,
 * including on environments where the {@code accApproval} process definition is correctly registered.
 */
public class HamiltonB2BApprovalBusinessProcessStrategy extends DefaultB2BApprovalBusinessProcessStrategy
{
	private static final String HAMILTON_SITE_UID = "hamilton";

	protected static final Logger LOG = Logger.getLogger(HamiltonB2BApprovalBusinessProcessStrategy.class);

	private BaseSiteService baseSiteService;

	@Override
	public void createB2BBusinessProcess(final OrderModel order)
	{
		if (isHamiltonSite())
		{
			if (LOG.isDebugEnabled())
			{
				LOG.debug("Skipping B2B approval business process for hamilton order " + order.getCode()
						+ " - approval workflow is bypassed for the hamilton site.");
			}
			return;
		}

		super.createB2BBusinessProcess(order);
	}

	private boolean isHamiltonSite()
	{
		final BaseSiteModel currentSite = baseSiteService.getCurrentBaseSite();
		return currentSite != null && HAMILTON_SITE_UID.equals(currentSite.getUid());
	}

	public void setBaseSiteService(final BaseSiteService baseSiteService)
	{
		this.baseSiteService = baseSiteService;
	}
}
