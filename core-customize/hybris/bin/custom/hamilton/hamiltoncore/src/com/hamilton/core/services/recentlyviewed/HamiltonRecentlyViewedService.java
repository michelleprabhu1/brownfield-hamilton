/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.services.recentlyviewed;

import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.core.model.user.CustomerModel;

import java.util.List;


/**
 * My Account EPIC - US_152 ("...recently viewed products, persisted across sessions"). The only
 * OOTB-adjacent mechanism ({@code RecentViewedItemsService} in the already-active
 * {@code sapymktrecommendation} extension) is session-scoped only
 * ({@code sessionService.getOrLoadAttribute(...)}), never persisted to any item type, and never REST
 * exposed - insufficient for a story that requires "earlier in their account history" (cross-session)
 * visibility. This service records/reads {@code HamiltonRecentlyViewedEntry} rows (see
 * hamiltoncore-items.xml) to fill that gap.
 */
public interface HamiltonRecentlyViewedService
{
	/**
	 * Records that {@code customer} viewed {@code product} just now. If an entry already exists for
	 * that (customer, product) pair, its {@code viewDate} is updated to now rather than creating a
	 * duplicate row (dedupes by product, per this org's GDPR data-minimization guidance - avoids
	 * accumulating unbounded duplicate PII-adjacent rows for repeat views of the same product).
	 */
	void recordView(CustomerModel customer, ProductModel product);

	/**
	 * Returns up to {@code maxResults} distinct products most recently viewed by {@code customer},
	 * ordered most-recent-first.
	 */
	List<ProductModel> getRecentlyViewed(CustomerModel customer, int maxResults);
}
