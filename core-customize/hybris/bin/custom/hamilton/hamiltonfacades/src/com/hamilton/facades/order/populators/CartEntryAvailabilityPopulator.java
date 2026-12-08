/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.facades.order.populators;

import de.hybris.platform.commercefacades.order.data.OrderEntryData;
import de.hybris.platform.commerceservices.stock.CommerceStockService;
import de.hybris.platform.converters.Populator;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.ordersplitting.model.StockLevelModel;
import de.hybris.platform.ordersplitting.model.WarehouseModel;
import de.hybris.platform.stock.StockService;
import de.hybris.platform.store.BaseStoreModel;

import java.util.Collection;
import java.util.List;
import java.util.Optional;


/**
 * Cart EPIC (US_129) / Checkout EPIC (US_138) - line-level availability, re-scoped to be OOTB
 * (native {@link StockLevelModel} / warehousing extension) instead of the removed mock ERP Price/
 * Inventory integration - see hamilton/checkout/OOTB-COVERAGE-NOTES.md's US_138 section and
 * hamilton/cart/OOTB-COVERAGE-NOTES.md's US_129 section for the full before/after history.
 *
 * Mirrors the exact OOTB stock APIs already used elsewhere in this codebase for order-splitting
 * (see com.hamilton.fulfilmentprocess.strategy.impl.SplitByAvailableCount /
 * SplitByWarehouse, both of which are already active - this project's `warehousing` extension is
 * live and StockLevel/Warehouse master data already exists via hamiltoninitialdata's
 * products-stocklevels.impex / products-pos-stocklevels.impex):
 *
 * - availableQuantity: {@link CommerceStockService#getStockLevelForProductAndBaseStore(ProductModel,
 *   BaseStoreModel)}, the same call used by SplitByAvailableCount to decide whether an entry's
 *   quantity is coverable - the aggregate stock across the order's BaseStore's warehouses.
 * - warehouseIsoCode: NEEDS PO CONFIRMATION - the field name (inherited unchanged from the removed
 *   ERP-sourced field) suggests an ISO country/region code, but the OOTB {@link WarehouseModel}
 *   has no such attribute; this populator sets it to the fulfilling warehouse's own {@code code}
 *   (the first warehouse - per {@link StockService#getStockLevels}, mirroring
 *   SplitByWarehouse's own candidate-warehouse iteration - with available stock), as the closest
 *   OOTB equivalent. Re-confirm the intended semantics of this field with the PO; if a literal ISO
 *   country code is required, it would need to be derived from that Warehouse's own address
 *   instead.
 */
public class CartEntryAvailabilityPopulator implements Populator<AbstractOrderEntryModel, OrderEntryData>
{
	private CommerceStockService commerceStockService;
	private StockService stockService;

	@Override
	public void populate(final AbstractOrderEntryModel source, final OrderEntryData target)
	{
		final ProductModel product = source.getProduct();
		final BaseStoreModel store = source.getOrder() == null ? null : source.getOrder().getStore();
		if (product == null || store == null)
		{
			return;
		}

		final Long availableQuantity = getCommerceStockService().getStockLevelForProductAndBaseStore(product, store);
		if (availableQuantity != null)
		{
			target.setAvailableQuantity(availableQuantity);
		}

		findFulfillingWarehouseCode(product, store).ifPresent(target::setWarehouseIsoCode);
	}

	protected Optional<String> findFulfillingWarehouseCode(final ProductModel product, final BaseStoreModel store)
	{
		final List<WarehouseModel> warehouses = store.getWarehouses();
		if (warehouses == null || warehouses.isEmpty())
		{
			return Optional.empty();
		}

		final Collection<StockLevelModel> stockLevels = getStockService().getStockLevels(product, warehouses);
		if (stockLevels == null)
		{
			return Optional.empty();
		}

		return stockLevels.stream()
				.filter(stockLevel -> stockLevel.getAvailable() > 0)
				.map(StockLevelModel::getWarehouse)
				.filter(java.util.Objects::nonNull)
				.map(WarehouseModel::getCode)
				.findFirst();
	}

	protected CommerceStockService getCommerceStockService()
	{
		return commerceStockService;
	}

	public void setCommerceStockService(final CommerceStockService commerceStockService)
	{
		this.commerceStockService = commerceStockService;
	}

	protected StockService getStockService()
	{
		return stockService;
	}

	public void setStockService(final StockService stockService)
	{
		this.stockService = stockService;
	}
}
