/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.interceptors;

import de.hybris.platform.core.model.user.CustomerModel;
import de.hybris.platform.servicelayer.interceptor.InterceptorContext;
import de.hybris.platform.servicelayer.interceptor.InterceptorException;
import de.hybris.platform.servicelayer.interceptor.ValidateInterceptor;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


/**
 * My Account EPIC - US_148 ("...the change is logged for audit purposes"). OOTB already covers the
 * actual profile-update mechanism ({@code CustomerFacade.updateFullProfile(CustomerData)}, backing
 * the OOTB {@code UsersController} {@code PATCH /{baseSiteId}/users/{userId}} endpoint - see this
 * extension's sibling {@code hamiltonocc/OOTB-COVERAGE-NOTES-MY-ACCOUNT.md}) but provides no
 * structured audit trail beyond the implicit {@code modifiedtime} column - this interceptor fills
 * that specific gap for the two attributes US_148's acceptance criteria care about: display name
 * and login email (the {@code uid} attribute is the account email/login, changed via the OOTB
 * {@code changeUid} flow - see US_149).
 * <p>
 * Per this org's GDPR data-minimization guidance, only the customer's PK, the name of the field that
 * changed, and a timestamp are logged - never the actual old/new value - so this audit trail doesn't
 * duplicate PII into log storage. Logged via a dedicated SLF4J logger
 * ({@code com.hamilton.audit.customer}) rather than the class logger, so audit log routing/retention
 * can be configured independently of ordinary application logging.
 */
public class HamiltonCustomerAuditLogInterceptor implements ValidateInterceptor<CustomerModel>
{
	private static final Logger AUDIT_LOG = LoggerFactory.getLogger("com.hamilton.audit.customer");

	@Override
	public void onValidate(final CustomerModel customer, final InterceptorContext ctx) throws InterceptorException
	{
		if (ctx.isNew(customer))
		{
			// Only interested in changes to existing customers, not initial registration.
			return;
		}

		if (ctx.isModified(customer, CustomerModel.NAME))
		{
			AUDIT_LOG.info("Customer profile field changed: customerPk={}, field={}, timestamp={}", customer.getPk(), "name",
					Instant.now());
		}

		if (ctx.isModified(customer, CustomerModel.UID))
		{
			AUDIT_LOG.info("Customer profile field changed: customerPk={}, field={}, timestamp={}", customer.getPk(), "uid",
					Instant.now());
		}
	}
}
