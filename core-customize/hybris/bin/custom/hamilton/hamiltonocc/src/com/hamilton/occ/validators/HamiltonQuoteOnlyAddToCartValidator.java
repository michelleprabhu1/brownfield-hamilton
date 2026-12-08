/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.validators;

import de.hybris.platform.commerceservices.order.CommerceCartModificationException;
import de.hybris.platform.commerceservices.order.validator.AddToCartValidator;
import de.hybris.platform.commerceservices.service.data.CommerceCartParameter;
import de.hybris.platform.core.model.product.ProductModel;

import static de.hybris.platform.servicelayer.util.ServicesUtil.validateParameterNotNull;

/**
 * Blocks Add to Cart for any {@link ProductModel} flagged {@code quoteOnly=true} (Product Comparison
 * EPIC, US_120 - see {@code hamiltoncore-items.xml}'s {@code Product.quoteOnly} attribute comment and
 * {@code com.hamilton.facades.product.populators.ProductQuoteOnlyPopulator} for the read-side of this
 * same flag on {@code ProductData}). Quote-only products must go through the Request Quote flow instead
 * of a direct cart purchase; this validator is the enforcement point on the write side (add-to-cart),
 * mirroring the purchasability signal already exposed to the storefront on the read side.
 *
 * <p>Registered as an {@link AddToCartValidator} - the OOTB, add-to-cart-time hook point (mergeable
 * {@code addToCartValidators} list bean, consumed by {@code DefaultCommerceAddToCartStrategy} - see
 * {@code commerceservices-spring.xml}) - not to be confused with {@code B2BPlaceOrderCartValidator}
 * (a different, place-order-time hook already customized in this extension by
 * {@link HamiltonB2BPlaceOrderCartValidator} for an unrelated cost-center bypass concern). A quote-only
 * product must never reach the cart in the first place, so add-to-cart-time is the correct point to
 * reject it, rather than deferring the check to place-order-time.
 *
 * <p>A rejected add-to-cart throws {@link CommerceCartModificationException}, which OCC maps to HTTP 400
 * (see {@code commercewebservices/project.properties}'s
 * {@code webservicescommons.resthandlerexceptionresolver.commercewebservices.CommerceCartModificationException.status=400}) -
 * no new exception-resolver configuration is required for this.
 */
public class HamiltonQuoteOnlyAddToCartValidator implements AddToCartValidator
{
	@Override
	public boolean supports(final CommerceCartParameter parameter)
	{
		return parameter != null && parameter.getProduct() != null;
	}

	@Override
	public void validate(final CommerceCartParameter parameter) throws CommerceCartModificationException
	{
		validateParameterNotNull(parameter, "Parameter must be specified");
		final ProductModel product = parameter.getProduct();
		validateParameterNotNull(product, "Product must be specified in parameter");

		if (Boolean.TRUE.equals(product.getQuoteOnly()))
		{
			throw new CommerceCartModificationException(
					"Product " + product.getCode() + " is quote-only and cannot be added to cart directly - request a quote instead");
		}
	}
}
