/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.facades.order.populators;

import de.hybris.platform.commercefacades.order.data.OrderEntryData;
import de.hybris.platform.converters.Populator;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.core.model.security.PrincipalGroupModel;
import de.hybris.platform.core.model.user.UserGroupModel;
import de.hybris.platform.core.model.user.UserModel;
import de.hybris.platform.europe1.enums.UserPriceGroup;
import de.hybris.platform.europe1.jalo.PriceRow;
import de.hybris.platform.jalo.order.price.PriceInformation;
import de.hybris.platform.product.PriceService;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;


/**
 * Cart EPIC (US_129) / Checkout EPIC (US_138) - contract vs. list pricing, re-scoped to be OOTB
 * (native europe1 pricing engine) instead of the removed mock ERP Price/Inventory integration -
 * see hamilton/checkout/OOTB-COVERAGE-NOTES.md's US_138 section and
 * hamilton/cart/OOTB-COVERAGE-NOTES.md's US_129 section for the full before/after history.
 *
 * Mirrors the exact OOTB pricing API already used elsewhere in this codebase (see
 * com.hamilton.core.search.solrfacetsearch.provider.impl.ProductVolumePricesProvider, which reads
 * volume-price tiers off the same {@link PriceService#getPriceInformationsForProduct(ProductModel)}
 * call): every {@link PriceRow} qualifies for a product via a {@link PriceInformation} entry, and
 * a price row scoped to a {@link UserPriceGroup} (the {@link PriceRow#UG} qualifier) is this
 * platform's OOTB mechanism for a customer/contract-specific price, distinct from a group-agnostic
 * "list" price row.
 *
 * - "List" price = the PriceInformation with no {@link PriceRow#UG} qualifier (the standard price
 *   every buyer sees, regardless of group membership).
 * - "Contract" price = the PriceInformation whose {@link PriceRow#UG} qualifier matches one of the
 *   ordering buyer's own {@link UserPriceGroup} tags - see
 *   hamilton/cart/OOTB-COVERAGE-NOTES.md for the NEEDS PO CONFIRMATION note on how/where Hamilton's
 *   real B2B buyers get assigned to a UserPriceGroup, since no such assignment currently exists in
 *   this project's own sample data - only the OOTB PowerTools sample store defines B2B
 *   customer/group data today).
 *
 * RESOLVED (previously flagged NEEDS VERIFICATION): confirmed against this platform's own
 * `europe1-items.xml` (`bin/platform/ext/europe1/resources/europe1-items.xml`) and its generated
 * sources - {@code UserPriceGroup} is a dynamic *enum* type
 * (`<enumtype code="UserPriceGroup" generate="true"/>`), generated as
 * {@link de.hybris.platform.europe1.enums.UserPriceGroup}, **not** a model/item class (there is no
 * `UserPriceGroupModel`). It is never a member of {@code User.groups} - {@code europe1} instead
 * tags it onto principals directly: a single-value {@code Europe1PriceFactory_UPG} attribute on
 * {@link UserModel} itself, and a single-value {@code userPriceGroup} attribute on
 * {@link UserGroupModel} (so a whole user group can share one contract tier). Both are read by
 * {@link #getBuyerPriceGroups(AbstractOrderEntryModel)} below.
 */
public class CartEntryContractPricingPopulator implements Populator<AbstractOrderEntryModel, OrderEntryData>
{
	private PriceService priceService;

	@Override
	public void populate(final AbstractOrderEntryModel source, final OrderEntryData target)
	{
		final ProductModel product = source.getProduct();
		if (product == null)
		{
			return;
		}

		final List<PriceInformation> priceInfos = getPriceService().getPriceInformationsForProduct(product);
		if (priceInfos == null || priceInfos.isEmpty())
		{
			return;
		}

		final PriceInformation listPriceInfo = findListPriceInformation(priceInfos);
		if (listPriceInfo == null)
		{
			return;
		}
		final Double listPrice = Double.valueOf(listPriceInfo.getPriceValue().getValue());
		target.setListPrice(listPrice);

		final Set<UserPriceGroup> buyerPriceGroups = getBuyerPriceGroups(source);
		final PriceInformation contractPriceInfo = findContractPriceInformation(priceInfos, buyerPriceGroups);

		if (contractPriceInfo != null)
		{
			final Double contractPrice = Double.valueOf(contractPriceInfo.getPriceValue().getValue());
			target.setContractPrice(contractPrice);
			target.setContractPricingApplied(Boolean.valueOf(!contractPrice.equals(listPrice)));
		}
		else
		{
			target.setContractPricingApplied(Boolean.FALSE);
		}
	}

	/**
	 * The group-agnostic price row (no {@link PriceRow#UG} qualifier), which is what every buyer
	 * without a contract-specific override sees. Falls back to the first candidate if every price
	 * row on the product happens to be group-scoped (should not normally happen for a product that
	 * is also meant to be purchasable by non-contract buyers).
	 */
	protected PriceInformation findListPriceInformation(final List<PriceInformation> priceInfos)
	{
		for (final PriceInformation priceInfo : priceInfos)
		{
			if (priceInfo.getQualifiers().get(PriceRow.UG) == null)
			{
				return priceInfo;
			}
		}
		return priceInfos.get(0);
	}

	protected PriceInformation findContractPriceInformation(final List<PriceInformation> priceInfos,
			final Set<UserPriceGroup> buyerPriceGroups)
	{
		if (buyerPriceGroups.isEmpty())
		{
			return null;
		}
		for (final PriceInformation priceInfo : priceInfos)
		{
			final Object userGroupQualifier = priceInfo.getQualifiers().get(PriceRow.UG);
			if (isBuyerPriceGroup(userGroupQualifier, buyerPriceGroups))
			{
				return priceInfo;
			}
		}
		return null;
	}

	protected boolean isBuyerPriceGroup(final Object userGroupQualifier, final Set<UserPriceGroup> buyerPriceGroups)
	{
		return userGroupQualifier instanceof UserPriceGroup && buyerPriceGroups.contains(userGroupQualifier);
	}

	/**
	 * The ordering buyer's own {@link UserPriceGroup} tag(s), resolved the same way europe1's OOTB
	 * {@code Europe1PriceFactory} does: a direct, single-value override on the {@link UserModel}
	 * itself ({@code Europe1PriceFactory_UPG}) if set, plus the single-value {@code userPriceGroup}
	 * tag on each {@link UserGroupModel} the buyer belongs to (so an entire negotiated-contract
	 * cohort can be assigned a price group once, at the group level, rather than per user). Neither
	 * is a {@code User.groups} membership check against the price group itself - {@code UserPriceGroup}
	 * is an enum tag, not a group/principal.
	 */
	protected Set<UserPriceGroup> getBuyerPriceGroups(final AbstractOrderEntryModel source)
	{
		final UserModel user = source.getOrder() == null ? null : source.getOrder().getUser();
		if (user == null)
		{
			return Collections.emptySet();
		}

		final Set<UserPriceGroup> buyerPriceGroups = new HashSet<>();

		final UserPriceGroup ownPriceGroup = user.getEurope1PriceFactory_UPG();
		if (ownPriceGroup != null)
		{
			buyerPriceGroups.add(ownPriceGroup);
		}

		final Set<PrincipalGroupModel> groups = user.getGroups();
		if (groups != null)
		{
			for (final PrincipalGroupModel group : groups)
			{
				if (group instanceof UserGroupModel)
				{
					final UserPriceGroup groupPriceGroup = ((UserGroupModel) group).getUserPriceGroup();
					if (groupPriceGroup != null)
					{
						buyerPriceGroups.add(groupPriceGroup);
					}
				}
			}
		}

		return buyerPriceGroups;
	}

	protected PriceService getPriceService()
	{
		return priceService;
	}

	public void setPriceService(final PriceService priceService)
	{
		this.priceService = priceService;
	}
}
