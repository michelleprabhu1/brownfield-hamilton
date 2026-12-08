/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.controllers;

import de.hybris.platform.commercefacades.order.CartFacade;
import de.hybris.platform.commercefacades.order.OrderFacade;
import de.hybris.platform.commercefacades.order.data.OrderData;
import de.hybris.platform.commercefacades.order.data.OrderEntryData;
import de.hybris.platform.commerceservices.order.CommerceCartModificationException;
import de.hybris.platform.core.model.order.CartModel;
import de.hybris.platform.order.CartService;
import de.hybris.platform.servicelayer.model.ModelService;

import jakarta.annotation.Resource;

import java.util.ArrayList;
import java.util.List;

import org.apache.commons.lang3.StringUtils;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.hamilton.occ.dto.AdditionalConfirmationEmailsWsDTO;
import com.hamilton.occ.dto.HamiltonReorderResultWsDTO;


/**
 * Cart-scoped custom OCC endpoints, additive to the standard commercewebservices cart/checkout
 * endpoints (address entry/selection, delivery mode selection, order placement, etc. are all already
 * covered OOTB - see js-storefront/src/app/hamilton/checkout/OOTB-COVERAGE-NOTES.md). Originally built
 * for the Checkout EPIC (US_132, US_135); extended for the Order Management EPIC (US_143 reorder) since
 * "reorder" lands items on the session cart just like the two existing endpoints below.
 * <p>
 * NEEDS VERIFICATION: this controller's {@code @RequestMapping} path
 * ("/{baseSiteId}/users/{userId}/carts/{cartId}/hamilton/...") is written to match the well-documented
 * OOTB commercewebservices v2 OCC URL convention, but could not be cross-checked against that
 * extension's own controllers since commercewebservices' web/src is not vendored in this checkout
 * (only its jar is on the build classpath via hamiltonocc's requires-extension). The two cart-mutating
 * endpoints below resolve the acting cart via {@code CartService.getSessionCart()} (the session-scoped
 * active cart, which is what the {@code cartId} path segment resolves to for the common "current cart"
 * storefront calls Spartacus makes) rather than re-implementing full multi-cart-by-code resolution -
 * confirm this matches how {@code cartId} is resolved elsewhere in this project's OCC layer once
 * buildable. {@code reorder} uses {@code CartFacade.addToCart}, which resolves the same session cart
 * internally.
 */
@RestController
@RequestMapping(value = "/{baseSiteId}/users/{userId}/carts/{cartId}/hamilton")
public class HamiltonoccController
{
	@Resource(name = "cartService")
	private CartService cartService;

	@Resource(name = "modelService")
	private ModelService modelService;

	@Resource(name = "orderFacade")
	private OrderFacade orderFacade;

	@Resource(name = "cartFacade")
	private CartFacade cartFacade;

	/**
	 * US_135 - "As a buyer, I want to add extra email addresses to receive a copy of my order
	 * confirmation...". Persists the buyer-entered, comma-separated extra recipient list onto the
	 * cart's {@code additionalConfirmationEmails} attribute (see hamiltoncore-items.xml), which is
	 * assumed to carry over onto the placed Order (see hamiltoncore-items.xml's NEEDS VERIFICATION
	 * note) for HamiltonEmailGenerationService to read when the order-confirmation email is sent.
	 */
	@PatchMapping(value = "/confirmationemails", consumes = "application/json")
	@ResponseStatus(HttpStatus.OK)
	public void setAdditionalConfirmationEmails(@RequestBody final AdditionalConfirmationEmailsWsDTO body)
	{
		final CartModel cart = cartService.getSessionCart();
		cart.setAdditionalConfirmationEmails(StringUtils.trimToNull(body.getAdditionalConfirmationEmails()));
		modelService.save(cart);
	}

	/**
	 * US_132 - "As a buyer, I want a 'Use same address for billing' option...". Copies the cart's
	 * existing delivery (shipping) address onto {@code CartModel.paymentAddress}, the OOTB
	 * AbstractOrder attribute that represents the billing/invoice address independently of any
	 * card PaymentInfo - appropriate here since Checkout EPIC US_136 explicitly rules out any
	 * online-payment-capture flow (PO/invoice ordering only, no PaymentInfo object is ever created).
	 */
	@PostMapping(value = "/billingaddress/samesasshipping")
	@ResponseStatus(HttpStatus.OK)
	public void useShippingAddressForBilling()
	{
		final CartModel cart = cartService.getSessionCart();
		if (cart.getDeliveryAddress() == null)
		{
			throw new IllegalStateException(
					"Cart has no delivery/shipping address set yet - set one before requesting billing = shipping (US_132)");
		}
		cart.setPaymentAddress(cart.getDeliveryAddress());
		modelService.save(cart);
	}

	/**
	 * US_143 - "As a buyer, I want to reorder items from a past order...". Adds every line item of the
	 * given past order back onto the current session cart via {@code CartFacade.addToCart(code, qty)},
	 * the OOTB single-line add-to-cart primitive. hybris exposes no ready-made "reorder whole order"
	 * facade method anywhere in the vendored modules (checked {@code OrderFacade}, {@code CartFacade},
	 * and the B2B accelerator's {@code B2BOrdersController}), so this endpoint is the thin custom
	 * wrapper that was missing. Per-entry failures (e.g. a since-discontinued product) are swallowed
	 * and reported back in {@code skippedProductCodes} rather than aborting the whole reorder.
	 */
	@PostMapping(value = "/reorder")
	@ResponseStatus(HttpStatus.OK)
	public HamiltonReorderResultWsDTO reorder(@RequestParam("orderCode") final String orderCode)
	{
		final OrderData order = orderFacade.getOrderDetailsForCode(orderCode);

		int addedEntryCount = 0;
		final List<String> skippedProductCodes = new ArrayList<>();

		for (final OrderEntryData entry : order.getEntries())
		{
			final String productCode = entry.getProduct().getCode();
			try
			{
				cartFacade.addToCart(productCode, entry.getQuantity());
				addedEntryCount++;
			}
			catch (final CommerceCartModificationException e)
			{
				skippedProductCodes.add(productCode);
			}
		}

		final HamiltonReorderResultWsDTO result = new HamiltonReorderResultWsDTO();
		result.setOrderCode(orderCode);
		result.setAddedEntryCount(addedEntryCount);
		result.setSkippedProductCodes(skippedProductCodes);
		return result;
	}
}
