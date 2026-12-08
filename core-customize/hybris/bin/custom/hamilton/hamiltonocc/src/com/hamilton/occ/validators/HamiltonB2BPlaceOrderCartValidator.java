/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.validators;

import de.hybris.platform.b2b.enums.CheckoutPaymentType;
import de.hybris.platform.commercefacades.order.data.CartData;
import de.hybris.platform.basecommerce.model.site.BaseSiteModel;
import de.hybris.platform.site.BaseSiteService;

import jakarta.annotation.Resource;

import org.apache.commons.collections4.CollectionUtils;
import org.springframework.validation.Errors;
import org.springframework.validation.Validator;


/**
 * Hamilton-specific override of {@link de.hybris.platform.b2bocc.validators.B2BPlaceOrderCartValidator}.
 * <p>
 * Logic is identical to the OOTB validator for every base site EXCEPT "hamilton": for the hamilton
 * site only, the OOTB "cart.costCenterNotSet" rejection (cost center required whenever the cart's
 * payment type is ACCOUNT) is skipped. Hamilton defaults every eligible cart's payment type to
 * ACCOUNT at cart-creation time (see {@code HamiltonCartDefaultPaymentTypePrepareInterceptor}), and
 * per the business decision behind this change, cost center is not required at order-placement time
 * on this site.
 * <p>
 * <b>This bean REPLACES the shared {@code b2BPlaceOrderCartValidator} bean/alias</b> used by
 * {@code /occ/v2/{baseSiteId}/orgUsers/current/orders} across ALL base sites, because OCC v2 runs a
 * single shared Spring web context for every site (there is no per-site bean-override mechanism in
 * this layer). The {@link #isHamiltonSite()} check below is therefore load-bearing: it is what keeps
 * this behavior change scoped to hamilton and preserves the OOTB cost-center requirement for every
 * other site sharing this deployment.
 */
public class HamiltonB2BPlaceOrderCartValidator implements Validator
{
	private static final String HAMILTON_SITE_UID = "hamilton";

	@Resource(name = "baseSiteService")
	private BaseSiteService baseSiteService;

	@Override
	public boolean supports(final Class<?> clazz)
	{
		return CartData.class.equals(clazz);
	}

	@Override
	public void validate(final Object target, final Errors errors)
	{
		final CartData cart = (CartData) target;

		if (!cart.isCalculated())
		{
			errors.reject("cart.notCalculated");
		}
		validateDeliveryInfo(cart, errors);
		if (CollectionUtils.isNotEmpty(cart.get_messages()))
		{
			errors.reject("cart.violateQuantityLimit");
		}
		validatePaymentInfo(cart, errors);
		if (isAccountPaymentType(cart) && cart.getCostCenter() == null && !isHamiltonSite())
		{
			errors.reject("cart.costCenterNotSet");
		}
	}

	/**
	 * @return true only when the current request's base site is "hamilton" - keeps the cost-center
	 * bypass scoped to this site even though the validator bean itself is shared platform-wide.
	 */
	protected boolean isHamiltonSite()
	{
		final BaseSiteModel currentSite = baseSiteService.getCurrentBaseSite();
		return currentSite != null && HAMILTON_SITE_UID.equals(currentSite.getUid());
	}

	private void validatePaymentInfo(final CartData cart, final Errors errors)
	{
		if (isOpfPayment(cart) && cart.getSapGenericPaymentInfo() == null)
		{
			errors.reject("cart.paymentInfoNotSet");
		}
		if (!isOpfPayment(cart) && isCardPaymentType(cart) && cart.getPaymentInfo() == null)
		{
			errors.reject("cart.paymentInfoNotSet");
		}
	}

	private void validateDeliveryInfo(final CartData cart, final Errors errors)
	{
		if (cart.getDeliveryAddress() == null)
		{
			errors.reject("cart.deliveryAddressNotSet");
		}
		if (cart.getDeliveryMode() == null)
		{
			errors.reject("cart.deliveryModeNotSet");
		}
	}

	private boolean isOpfPayment(final CartData cart)
	{
		return cart.getSapPaymentOptionId() != null;
	}

	private boolean isCardPaymentType(final CartData cart)
	{
		return CheckoutPaymentType.CARD.getCode().equals(cart.getPaymentType().getCode());
	}

	private boolean isAccountPaymentType(final CartData cart)
	{
		return CheckoutPaymentType.ACCOUNT.getCode().equals(cart.getPaymentType().getCode());
	}

	public void setBaseSiteService(final BaseSiteService baseSiteService)
	{
		this.baseSiteService = baseSiteService;
	}
}
