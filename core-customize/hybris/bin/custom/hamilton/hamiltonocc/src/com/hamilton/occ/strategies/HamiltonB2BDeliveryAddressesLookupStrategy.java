/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.strategies;

import com.sap.hybris.sapcustomerb2b.inbound.DefaultSAPB2BDeliveryAddressesLookupStrategy;

import de.hybris.platform.b2b.enums.CheckoutPaymentType;
import de.hybris.platform.basecommerce.model.site.BaseSiteModel;
import de.hybris.platform.commerceservices.customer.CustomerAccountService;
import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.core.model.user.AddressModel;
import de.hybris.platform.core.model.user.CustomerModel;
import de.hybris.platform.core.model.user.UserModel;
import de.hybris.platform.site.BaseSiteService;

import java.util.Collections;
import java.util.List;


/**
 * Fixes an OOTB gap in B2B {@code ACCOUNT}-payment delivery-address resolution, scoped to the
 * "hamilton" base site only.
 * <p>
 * {@code DefaultB2BDeliveryAddressesLookupStrategy.getDeliveryAddressesForOrder} (see
 * {@code de.hybris.platform.b2bacceleratorservices.strategies.impl.DefaultB2BDeliveryAddressesLookupStrategy})
 * only treats a delivery address as "supported" for an {@code ACCOUNT}-type order if it can be resolved
 * either through the order's cost center's B2BUnit branch, or - per
 * {@link DefaultSAPB2BDeliveryAddressesLookupStrategy}, the SAP override this class extends - through the
 * B2BUnit's own shared address book. If neither yields a match, it returns an empty list, and
 * {@code DefaultCheckoutFacade.getDeliveryAddress()} then silently returns {@code null} even when
 * {@code cart.getDeliveryAddress()} is non-null, so
 * {@code DefaultB2BCheckoutFacade.isValidCheckoutCart()} rejects the order with
 * "cart.deliveryAddress.invalid" - regardless of what address is actually on the cart.
 * <p>
 * hamilton has no cost centers (bypassed by {@link com.hamilton.occ.validators.HamiltonB2BPlaceOrderCartValidator}
 * per US_136) and every new cart defaults to {@code ACCOUNT}
 * (see {@link com.hamilton.occ.interceptors.HamiltonCartDefaultPaymentTypePrepareInterceptor}), while
 * US_131 requires supporting a brand-new, ad-hoc delivery address entered at checkout - one that was never
 * added to the B2BUnit's shared address book. Under the inherited OOTB/SAP logic, that combination always
 * yields an empty supported-address list, so every hamilton order fails checkout validation regardless of
 * how complete the cart actually is.
 * <p>
 * SECOND ROOT CAUSE (found after the first fallback below shipped): the original fallback only ever
 * returned the single address ALREADY set on the cart (via {@code abstractOrder.getDeliveryAddress()}).
 * That matches the "create a brand-new address" flow (the new address is set on the cart first, so it's
 * trivially "already there"), but not "select one of my EXISTING saved addresses" - at the moment
 * {@code B2BCartAddressValidator} runs, the cart's delivery address is still whatever it was BEFORE the
 * user's new selection, so the newly-chosen existing address never appeared in this strategy's result and
 * {@code B2BCartsController.setCartDeliveryAddress} rejected it with "cart.deliveryAddressInvalid" /
 * "Ungültige Adress-ID für aktuellen Warenkorb", even though that exact address is one the storefront
 * itself just offered the user to pick (the My Account / checkout address list is populated from
 * {@code CustomerAccountService.getAddressBookDeliveryEntries(CustomerModel)} - the customer's own personal
 * address book, not the B2BUnit's shared one). Fixed by having the fallback return the customer's full
 * personal delivery address book instead of just the cart's current address, so the validator's
 * accepted-address set matches exactly what the UI already lets the user pick from.
 * <p>
 * Scoped narrowly on purpose: only kicks in when the inherited OOTB/SAP lookup found nothing, the current
 * base site is "hamilton", and the order's payment type is {@code ACCOUNT} - in which case the customer's
 * own personal address book (falling back to just the cart's current delivery address if the order's user
 * isn't a {@code CustomerModel}, or the address book is empty) is returned as the supported addresses.
 * Every other site, every other payment type, and the normal cost-center/B2BUnit-address-book resolution
 * paths are left untouched.
 */
public class HamiltonB2BDeliveryAddressesLookupStrategy extends DefaultSAPB2BDeliveryAddressesLookupStrategy
{
	private static final String HAMILTON_SITE_UID = "hamilton";

	private BaseSiteService baseSiteService;
	private CustomerAccountService customerAccountService;

	@Override
	public List<AddressModel> getDeliveryAddressesForOrder(final AbstractOrderModel abstractOrder, final boolean visibleAddressesOnly)
	{
		final List<AddressModel> addresses = super.getDeliveryAddressesForOrder(abstractOrder, visibleAddressesOnly);

		if (addresses != null && !addresses.isEmpty())
		{
			return addresses;
		}

		if (!isHamiltonSite() || !CheckoutPaymentType.ACCOUNT.equals(abstractOrder.getPaymentType()))
		{
			return addresses;
		}

		final UserModel orderUser = abstractOrder.getUser();
		if (orderUser instanceof CustomerModel)
		{
			final List<AddressModel> personalAddressBook =
					customerAccountService.getAddressBookDeliveryEntries((CustomerModel) orderUser);
			if (personalAddressBook != null && !personalAddressBook.isEmpty())
			{
				return personalAddressBook;
			}
		}

		final AddressModel cartDeliveryAddress = abstractOrder.getDeliveryAddress();
		return cartDeliveryAddress == null ? addresses : Collections.singletonList(cartDeliveryAddress);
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

	public void setCustomerAccountService(final CustomerAccountService customerAccountService)
	{
		this.customerAccountService = customerAccountService;
	}
}
