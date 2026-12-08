/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.controllers;

import de.hybris.platform.commercefacades.product.data.ProductData;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.core.model.user.CustomerModel;
import de.hybris.platform.product.ProductService;
import de.hybris.platform.servicelayer.dto.converter.Converter;
import de.hybris.platform.servicelayer.user.UserService;

import jakarta.annotation.Resource;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.hamilton.core.services.recentlyviewed.HamiltonRecentlyViewedService;


/**
 * My Account EPIC - US_152 ("...view products viewed earlier in their account history", i.e.
 * recently-viewed products persisted across sessions). User-scoped (not cart-scoped), mirroring
 * {@code HamiltonOrderController}'s convention of a resource-scoped sibling controller rather than
 * adding onto the cart-scoped {@code HamiltonoccController}. The only OOTB-adjacent mechanism
 * ({@code RecentViewedItemsService} in the already-active {@code sapymktrecommendation} extension) is
 * session-scoped only ({@code sessionService.getOrLoadAttribute(...)}), never persisted to any item
 * type, and never REST-exposed - a genuine gap, filled here by
 * {@link HamiltonRecentlyViewedService} + the {@code HamiltonRecentlyViewedEntry} item type (see
 * hamiltoncore-items.xml).
 * <p>
 * NEEDS VERIFICATION: this controller's {@code @RequestMapping} path
 * ("/{baseSiteId}/users/{userId}/hamilton/recentlyviewed") could not be cross-checked against
 * commercewebservices' own controller source in this sandbox (only its jar is on the build
 * classpath) - unlike {@code HamiltonoccController}/{@code HamiltonOrderController}, this endpoint
 * has no directly analogous OOTB resource to mirror at all (it is entirely new), so the path is a
 * best-effort match of the general "/{baseSiteId}/users/{userId}/..." user-scoped OCC convention -
 * confirm once buildable. Similarly, the acting customer is resolved via
 * {@code UserService.getCurrentUser()} cast to {@link CustomerModel} - the same session-user
 * resolution idiom used throughout this codebase's facade layer (e.g.
 * {@code DefaultSimpleSuggestionFacade}) - rather than resolving the {@code userId} path variable
 * against a lookup service, since no existing hamiltonocc controller in this codebase resolves
 * {@code userId} any other way to copy from.
 */
@RestController
@RequestMapping(value = "/{baseSiteId}/users/{userId}/hamilton/recentlyviewed")
public class HamiltonRecentlyViewedController
{
	@Resource(name = "userService")
	private UserService userService;

	@Resource(name = "productService")
	private ProductService productService;

	@Resource(name = "hamiltonRecentlyViewedService")
	private HamiltonRecentlyViewedService hamiltonRecentlyViewedService;

	@Resource(name = "productConverter")
	private Converter<ProductModel, ProductData> productConverter;

	/**
	 * Records that the current customer just viewed {@code productCode}.
	 */
	@PostMapping
	@ResponseStatus(HttpStatus.OK)
	public void recordView(@RequestParam("productCode") final String productCode)
	{
		final CustomerModel customer = getCurrentCustomer();
		final ProductModel product = productService.getProductForCode(productCode);
		hamiltonRecentlyViewedService.recordView(customer, product);
	}

	/**
	 * Returns the current customer's most recently viewed products, most-recent-first.
	 */
	@GetMapping
	public List<ProductData> getRecentlyViewed(@RequestParam(value = "maxResults", required = false, defaultValue = "10") final int maxResults)
	{
		final CustomerModel customer = getCurrentCustomer();
		final List<ProductModel> products = hamiltonRecentlyViewedService.getRecentlyViewed(customer, maxResults);

		final List<ProductData> result = new ArrayList<>();
		for (final ProductModel product : products)
		{
			result.add(productConverter.convert(product));
		}
		return result;
	}

	protected CustomerModel getCurrentCustomer()
	{
		if (!(userService.getCurrentUser() instanceof CustomerModel))
		{
			throw new IllegalStateException("Current user is not a CustomerModel - recently-viewed tracking requires a signed-in customer");
		}
		return (CustomerModel) userService.getCurrentUser();
	}
}
