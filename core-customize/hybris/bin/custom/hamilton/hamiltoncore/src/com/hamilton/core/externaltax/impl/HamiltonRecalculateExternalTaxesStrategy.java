/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import de.hybris.platform.commerceservices.externaltax.impl.DefaultRecalculateExternalTaxesStrategy;
import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.servicelayer.session.SessionService;


/**
 * BUGFIX (found live: {@code POST /orgUsers/current/orders} failing with the OOTB
 * {@code IllegalArgumentException} "External tax document ... seems to contain taxes for more lines items than
 * available within &lt;order code&gt;", thrown by the platform's {@code DefaultApplyExternalTaxesStrategy}).
 * <p>
 * Root cause: the OOTB {@link DefaultRecalculateExternalTaxesStrategy#recalculate(AbstractOrderModel)} decides
 * whether to reuse the session-cached {@code ExternalTaxDocument} (see
 * {@code DefaultExternalTaxesService#SESSION_EXTERNAL_TAX_DOCUMENT}) purely by comparing a hash built from
 * {@link AbstractOrderModel#getModifiedtime()} (via the platform's {@code CommerceCartHashCalculationStrategy})
 * against a single session-scoped attribute - it never checks <em>which</em> cart/order the cached document was
 * actually built for. {@code DefaultCommercePlaceOrderStrategy#calculateOrder()} calls
 * {@code externalTaxesService.calculateExternalTaxes()} directly on the freshly created {@code OrderModel} - a
 * distinct persistent object from whichever {@code CartModel} the last checkout-step recalculation ran against.
 * If that new order's modified-time hash happens to collide with the previously cached cart's hash (very
 * plausible when both are saved within the same clock tick - e.g. placing an order immediately after a
 * checkout-step recalculation, or rapid scripted/Postman testing that hits both endpoints back-to-back),
 * {@code recalculate()} wrongly reports "no recalculation needed", and the <em>cart's</em> stale
 * {@code ExternalTaxDocument} (built for the cart's entry count at that time) gets blindly reapplied to the new
 * order - whose entries don't line up 1:1, tripping the OOTB line-count check.
 * <p>
 * Fix: track which order/cart <em>code</em> the cached hash was computed for, in a second session attribute, and
 * force a recalculation whenever the incoming {@link AbstractOrderModel}'s code differs from that - regardless
 * of whether the modified-time-based hash happens to match. This closes the cross-object cache-reuse gap
 * without changing the OOTB hash algorithm itself (same-object staleness detection - e.g. repeated
 * recalculation within the same cart during checkout - is left entirely to the platform's own logic via
 * {@code super.recalculate()}).
 */
public class HamiltonRecalculateExternalTaxesStrategy extends DefaultRecalculateExternalTaxesStrategy
{
	protected static final String SESSION_ATTR_ORDER_RECALCULATION_CODE = "hamiltonExternalTaxRecalculationOrderCode";

	private SessionService sessionService;

	@Override
	public boolean recalculate(final AbstractOrderModel abstractOrderModel)
	{
		final String currentCode = abstractOrderModel == null ? null : abstractOrderModel.getCode();
		final String cachedCode = getSessionService().getAttribute(SESSION_ATTR_ORDER_RECALCULATION_CODE);
		final boolean codeChanged = currentCode == null ? cachedCode != null : !currentCode.equals(cachedCode);

		// Always run the OOTB hash check too, so its own (correct) same-object staleness detection and its
		// session-hash bookkeeping still happen exactly as before.
		final boolean hashSaysRecalculate = super.recalculate(abstractOrderModel);

		getSessionService().setAttribute(SESSION_ATTR_ORDER_RECALCULATION_CODE, currentCode);

		return hashSaysRecalculate || codeChanged;
	}

	public SessionService getSessionService()
	{
		return sessionService;
	}

	public void setSessionService(final SessionService sessionService)
	{
		this.sessionService = sessionService;
	}
}
