/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax;

import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.platform.core.model.order.AbstractOrderModel;


/**
 * Looks up real-time tax values for an order from the ERP (Microsoft D365, reached via SAP CPI).
 * <p>
 * Implementations:
 * <ul>
 * <li>{@link com.hamilton.core.externaltax.impl.MockErpTaxLookupService} - deterministic, config-driven flat
 * rate, used until the real CPI endpoint is available (bean {@code mockErpTaxLookupService}).</li>
 * <li>{@link com.hamilton.core.externaltax.impl.CpiErpTaxLookupService} - calls out to SAP CPI via the
 * Integration Extension Pack ({@code destinationService} / {@code integrationRestTemplateFactory}); not yet
 * usable in production since the CPI destination is still a placeholder (bean {@code cpiErpTaxLookupService}).
 * </li>
 * <li>{@link com.hamilton.core.externaltax.impl.HamiltonErpTaxLookupServiceSwitch} - delegates to either of the
 * above based on the {@code hamilton.erp.tax.cpi.enabled} configuration flag, so the mock can be swapped for the
 * real integration without any structural/Spring-wiring change (bean {@code erpTaxLookupService}, the one
 * actually injected into {@link com.hamilton.core.externaltax.impl.HamiltonCalculateExternalTaxesStrategy}).</li>
 * </ul>
 */
public interface ErpTaxLookupService
{
	/**
	 * Retrieves the real-time tax breakdown for the given order from the ERP.
	 *
	 * @param order
	 *           the cart/order to calculate taxes for
	 * @return the tax breakdown per order entry and for shipping
	 */
	ErpTaxResponseData getTaxes(AbstractOrderModel order);
}
