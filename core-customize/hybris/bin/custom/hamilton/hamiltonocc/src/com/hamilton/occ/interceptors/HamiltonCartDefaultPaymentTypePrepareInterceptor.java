/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.interceptors;

import de.hybris.platform.b2b.enums.CheckoutPaymentType;
import de.hybris.platform.b2b.model.B2BCustomerModel;
import de.hybris.platform.core.model.order.CartModel;
import de.hybris.platform.core.model.user.UserModel;
import de.hybris.platform.servicelayer.interceptor.InterceptorContext;
import de.hybris.platform.servicelayer.interceptor.InterceptorException;
import de.hybris.platform.servicelayer.interceptor.PrepareInterceptor;
import de.hybris.platform.basecommerce.model.site.BaseSiteModel;
import de.hybris.platform.site.BaseSiteService;

import jakarta.annotation.Resource;


/**
 * Defaults a newly created cart's payment type to {@link CheckoutPaymentType#ACCOUNT} (invoice /
 * purchase-order billing) for B2B customers on the "hamilton" base site only, so that callers are
 * not required to explicitly {@code PUT /carts/{cartId}/paymenttype} before checkout.
 * <p>
 * Scoped narrowly on purpose:
 * <ul>
 * <li>Only fires for newly-created carts ({@link InterceptorContext#isNew}). Note that
 * {@code AbstractOrder.paymentType} carries an OOTB model-level default of {@code CARD}
 * (see {@code commerceservices-items.xml}), so {@code cart.getPaymentType()} is <b>never</b>
 * null on a fresh cart - a null-check guard here would always short-circuit and never default
 * anything. hamilton is invoice/PO-only (per US_136), so this interceptor unconditionally
 * overwrites the OOTB CARD default with ACCOUNT for every new cart it applies to. It does not
 * run again once the cart is no longer new, so it never overwrites a later explicit choice made
 * via the paymenttype endpoint.</li>
 * <li>Only fires on the "hamilton" base site - every other site sharing this deployment is
 * unaffected.</li>
 * <li>Only fires for {@link B2BCustomerModel} users (not anonymous/guest carts).</li>
 * </ul>
 * <p>
 * Intentionally does <b>not</b> create an invoice {@code PaymentInfo} here (unlike
 * {@code DefaultB2BCheckoutFacade#setPaymentTypeForCart}, which does for the same ACCOUNT case) -
 * {@code B2BPlaceOrderCartValidator#validatePaymentInfo} only requires payment info for CARD/OPF
 * payment types, so creating one eagerly on every cart mid-persistence of the cart itself is
 * unnecessary risk for no validation benefit. If a future requirement needs an invoice PaymentInfo
 * present earlier in checkout, that should be layered on separately rather than expanded here.
 */
public class HamiltonCartDefaultPaymentTypePrepareInterceptor implements PrepareInterceptor<CartModel>
{
	private static final String HAMILTON_SITE_UID = "hamilton";

	@Resource(name = "baseSiteService")
	private BaseSiteService baseSiteService;

	@Override
	public void onPrepare(final CartModel cart, final InterceptorContext ctx) throws InterceptorException
	{
		if (!ctx.isNew(cart))
		{
			return;
		}

		final BaseSiteModel currentSite = baseSiteService.getCurrentBaseSite();
		if (currentSite == null || !HAMILTON_SITE_UID.equals(currentSite.getUid()))
		{
			return;
		}

		final UserModel user = cart.getUser();
		if (!(user instanceof B2BCustomerModel))
		{
			return;
		}

		cart.setPaymentType(CheckoutPaymentType.ACCOUNT);
	}

	public void setBaseSiteService(final BaseSiteService baseSiteService)
	{
		this.baseSiteService = baseSiteService;
	}
}
