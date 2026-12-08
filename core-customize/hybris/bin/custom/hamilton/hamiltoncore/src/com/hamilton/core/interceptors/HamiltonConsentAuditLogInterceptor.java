/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.interceptors;

import de.hybris.platform.commerceservices.model.consent.ConsentModel;
import de.hybris.platform.servicelayer.interceptor.InterceptorContext;
import de.hybris.platform.servicelayer.interceptor.InterceptorException;
import de.hybris.platform.servicelayer.interceptor.ValidateInterceptor;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


/**
 * My Account EPIC - US_148 audit-logging counterpart to {@link HamiltonCustomerAuditLogInterceptor},
 * covering the give/withdraw-consent side of the story (OOTB {@code ConsentFacade.giveConsent}/
 * {@code withdrawConsent}, backed by {@code ConsentsController} - see
 * {@code hamiltonocc/OOTB-COVERAGE-NOTES-MY-ACCOUNT.md}).
 * <p>
 * Confirmed real item type ({@code commerceservices-items.xml}, itemtype code {@code Consent},
 * generated model {@link ConsentModel}) - the spec that originated this interceptor assumed a
 * {@code consentState} attribute, which does not exist on the real model; {@code ConsentModel}
 * instead directly persists {@code consentGivenDate} and {@code consentWithdrawnDate} (give/withdraw
 * are two separate timestamp attributes, not one state enum), so this interceptor logs a create event
 * and logs whichever of those two date attributes actually changed. The owning customer's PK is
 * directly reachable via {@link ConsentModel#getCustomer()} (a direct, non-derived relation on the
 * model), so the "fall back to the Consent's own PK + template id" contingency in the original spec
 * was not needed.
 * <p>
 * Same GDPR data-minimization approach as {@link HamiltonCustomerAuditLogInterceptor}: only PKs,
 * the consent template id, which attribute changed, and a timestamp are logged - never any consent
 * free-text/value content.
 */
public class HamiltonConsentAuditLogInterceptor implements ValidateInterceptor<ConsentModel>
{
	private static final Logger AUDIT_LOG = LoggerFactory.getLogger("com.hamilton.audit.customer");

	@Override
	public void onValidate(final ConsentModel consent, final InterceptorContext ctx) throws InterceptorException
	{
		final Object customerPk = consent.getCustomer() == null ? null : consent.getCustomer().getPk();
		final Object templateId = consent.getConsentTemplate() == null ? null : consent.getConsentTemplate().getId();

		if (ctx.isNew(consent))
		{
			AUDIT_LOG.info(
					"Consent created: consentPk={}, customerPk={}, consentTemplateId={}, field={}, timestamp={}",
					consent.getPk(), customerPk, templateId, "create", Instant.now());
			return;
		}

		if (ctx.isModified(consent, ConsentModel.CONSENTGIVENDATE))
		{
			AUDIT_LOG.info(
					"Consent field changed: consentPk={}, customerPk={}, consentTemplateId={}, field={}, timestamp={}",
					consent.getPk(), customerPk, templateId, "consentGivenDate", Instant.now());
		}

		if (ctx.isModified(consent, ConsentModel.CONSENTWITHDRAWNDATE))
		{
			AUDIT_LOG.info(
					"Consent field changed: consentPk={}, customerPk={}, consentTemplateId={}, field={}, timestamp={}",
					consent.getPk(), customerPk, templateId, "consentWithdrawnDate", Instant.now());
		}
	}
}
