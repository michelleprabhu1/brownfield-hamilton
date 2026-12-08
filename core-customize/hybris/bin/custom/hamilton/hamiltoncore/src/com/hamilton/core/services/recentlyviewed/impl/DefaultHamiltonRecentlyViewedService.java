/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.services.recentlyviewed.impl;

import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.core.model.user.CustomerModel;
import de.hybris.platform.servicelayer.model.ModelService;
import de.hybris.platform.servicelayer.search.FlexibleSearchQuery;
import de.hybris.platform.servicelayer.search.FlexibleSearchService;
import de.hybris.platform.servicelayer.search.SearchResult;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.util.Assert;

import com.hamilton.core.model.HamiltonRecentlyViewedEntryModel;
import com.hamilton.core.services.recentlyviewed.HamiltonRecentlyViewedService;


/**
 * Default implementation of {@link HamiltonRecentlyViewedService}. Uses
 * {@link FlexibleSearchService} directly (rather than a dedicated DAO layer) - matches the
 * lightweight, direct-FlexibleSearchService style commonly used for small custom hybris services;
 * this extension's other custom service ({@code SimpleSuggestionService}) uses a separate DAO layer
 * only because it needs the richer, reusable multi-variant query building that a DAO gives it.
 */
public class DefaultHamiltonRecentlyViewedService implements HamiltonRecentlyViewedService
{
	/** US_152 - cap on distinct-product recently-viewed rows retained per customer. */
	protected static final int MAX_ENTRIES = 20;

	// NOTE: {PK} is referenced as a literal (rather than an inherited ItemModel.PK constant),
	// matching this extension's own established FlexibleSearch convention - see
	// com.hamilton.core.suggestion.dao.impl.DefaultSimpleSuggestionDao's "SELECT {p.PK}" queries.
	private static final String FIND_ENTRY_FOR_CUSTOMER_AND_PRODUCT = "SELECT {PK} FROM {"
			+ HamiltonRecentlyViewedEntryModel._TYPECODE + "} WHERE {" + HamiltonRecentlyViewedEntryModel.CUSTOMER
			+ "}=?customer AND {" + HamiltonRecentlyViewedEntryModel.PRODUCT + "}=?product";

	private static final String FIND_ALL_ENTRIES_FOR_CUSTOMER_BY_DATE_DESC = "SELECT {PK} FROM {"
			+ HamiltonRecentlyViewedEntryModel._TYPECODE + "} WHERE {" + HamiltonRecentlyViewedEntryModel.CUSTOMER
			+ "}=?customer ORDER BY {" + HamiltonRecentlyViewedEntryModel.VIEWDATE + "} DESC";

	private FlexibleSearchService flexibleSearchService;
	private ModelService modelService;

	@Override
	public void recordView(final CustomerModel customer, final ProductModel product)
	{
		Assert.notNull(customer, "customer must not be null");
		Assert.notNull(product, "product must not be null");

		final List<HamiltonRecentlyViewedEntryModel> existing = findEntryForCustomerAndProduct(customer, product);

		final HamiltonRecentlyViewedEntryModel entry;
		if (existing.isEmpty())
		{
			entry = getModelService().create(HamiltonRecentlyViewedEntryModel.class);
			entry.setCustomer(customer);
			entry.setProduct(product);
		}
		else
		{
			entry = existing.get(0);
		}
		entry.setViewDate(new Date());
		getModelService().save(entry);

		trimToMaxEntries(customer);
	}

	@Override
	public List<ProductModel> getRecentlyViewed(final CustomerModel customer, final int maxResults)
	{
		Assert.notNull(customer, "customer must not be null");

		final List<HamiltonRecentlyViewedEntryModel> entries = findAllEntriesForCustomerByDateDesc(customer);

		final List<ProductModel> products = new ArrayList<>();
		for (final HamiltonRecentlyViewedEntryModel entry : entries)
		{
			if (products.size() >= maxResults)
			{
				break;
			}
			products.add(entry.getProduct());
		}
		return products;
	}

	/**
	 * Deletes the oldest entries beyond {@link #MAX_ENTRIES} for the given customer, so the number of
	 * persisted recently-viewed rows per customer never grows unbounded.
	 */
	protected void trimToMaxEntries(final CustomerModel customer)
	{
		final List<HamiltonRecentlyViewedEntryModel> entries = findAllEntriesForCustomerByDateDesc(customer);
		if (entries.size() > MAX_ENTRIES)
		{
			final List<HamiltonRecentlyViewedEntryModel> toRemove = entries.subList(MAX_ENTRIES, entries.size());
			getModelService().removeAll(toRemove);
		}
	}

	protected List<HamiltonRecentlyViewedEntryModel> findEntryForCustomerAndProduct(final CustomerModel customer,
			final ProductModel product)
	{
		final Map<String, Object> params = new HashMap<>();
		params.put("customer", customer);
		params.put("product", product);

		final FlexibleSearchQuery query = new FlexibleSearchQuery(FIND_ENTRY_FOR_CUSTOMER_AND_PRODUCT);
		query.addQueryParameters(params);
		query.setNeedTotal(false);

		final SearchResult<HamiltonRecentlyViewedEntryModel> result = getFlexibleSearchService().search(query);
		return result.getResult();
	}

	protected List<HamiltonRecentlyViewedEntryModel> findAllEntriesForCustomerByDateDesc(final CustomerModel customer)
	{
		final Map<String, Object> params = new HashMap<>();
		params.put("customer", customer);

		final FlexibleSearchQuery query = new FlexibleSearchQuery(FIND_ALL_ENTRIES_FOR_CUSTOMER_BY_DATE_DESC);
		query.addQueryParameters(params);
		query.setNeedTotal(false);

		final SearchResult<HamiltonRecentlyViewedEntryModel> result = getFlexibleSearchService().search(query);
		return result.getResult();
	}

	protected FlexibleSearchService getFlexibleSearchService()
	{
		return flexibleSearchService;
	}

	public void setFlexibleSearchService(final FlexibleSearchService flexibleSearchService)
	{
		this.flexibleSearchService = flexibleSearchService;
	}

	protected ModelService getModelService()
	{
		return modelService;
	}

	public void setModelService(final ModelService modelService)
	{
		this.modelService = modelService;
	}
}
