/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.occ.controllers;

import de.hybris.platform.commercefacades.order.OrderFacade;
import de.hybris.platform.commercefacades.order.data.OrderData;
import de.hybris.platform.commercefacades.order.data.OrderEntryData;
import de.hybris.platform.commercefacades.product.data.PriceData;

import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


/**
 * Order Management EPIC custom OCC endpoint, additive to the standard commercewebservices
 * users/{userId}/orders/{orderCode} endpoints (order history and order detail retrieval are already
 * covered OOTB - see this controller's sibling {@code HamiltonoccController} and the
 * OOTB-COVERAGE-NOTES for the Order Management EPIC).
 * <p>
 * US_143 - "As a buyer, I want to export my order details to a file (e.g. CSV)...". hybris has no OOTB
 * CSV/export mechanism for orders anywhere in the vendored modules or existing hamilton extensions
 * (checked {@code OrderAttachmentsController}, the OOTB {@code OrdersController}, and the B2B
 * accelerator's {@code B2BOrdersController}) - this is a genuine gap. This endpoint builds the CSV
 * directly from the same {@code OrderData}/{@code OrderEntryData} beans the OOTB order-detail endpoint
 * already returns, so it stays consistent with whatever that endpoint shows the buyer on-screen.
 * <p>
 * NEEDS VERIFICATION: this controller's {@code @RequestMapping} path
 * ("/{baseSiteId}/users/{userId}/orders/{orderCode}/hamilton/...") mirrors the OOTB v2 OCC URL
 * convention for the order-detail resource, but - like {@code HamiltonoccController} - could not be
 * cross-checked against commercewebservices' own controller source (only its jar is on the build
 * classpath). Confirm once buildable.
 */
@RestController
@RequestMapping(value = "/{baseSiteId}/users/{userId}/orders/{orderCode}/hamilton")
public class HamiltonOrderController
{
	private static final String CSV_LINE_SEPARATOR = "\r\n";

	@Resource(name = "orderFacade")
	private OrderFacade orderFacade;

	/**
	 * Builds a CSV export of the given order: a one-line order summary (code, placed date, status,
	 * total) followed by one row per line item (product code, product name, quantity, unit price,
	 * line total).
	 */
	@GetMapping(value = "/export", produces = "text/csv")
	public void exportOrderCsv(@PathVariable("orderCode") final String orderCode, final HttpServletResponse response) throws IOException
	{
		final OrderData order = orderFacade.getOrderDetailsForCode(orderCode);

		response.setContentType("text/csv");
		response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"order-" + orderCode + ".csv\"");

		final StringBuilder csv = new StringBuilder();
		csv.append("Order Code,Placed,Status,Total").append(CSV_LINE_SEPARATOR);
		csv.append(csvEscape(order.getCode())).append(',')
				.append(order.getCreated() == null ? "" : order.getCreated().toString()).append(',')
				.append(csvEscape(order.getStatusDisplay())).append(',')
				.append(order.getTotalPrice() == null ? "" : csvEscape(order.getTotalPrice().getFormattedValue()))
				.append(CSV_LINE_SEPARATOR).append(CSV_LINE_SEPARATOR);

		csv.append("Product Code,Product Name,Quantity,Unit Price,Line Total").append(CSV_LINE_SEPARATOR);
		for (final OrderEntryData entry : order.getEntries())
		{
			final PriceData basePrice = entry.getBasePrice();
			final PriceData totalPrice = entry.getTotalPrice();
			csv.append(csvEscape(entry.getProduct().getCode())).append(',')
					.append(csvEscape(entry.getProduct().getName())).append(',')
					.append(entry.getQuantity()).append(',')
					.append(basePrice == null ? "" : csvEscape(basePrice.getFormattedValue())).append(',')
					.append(totalPrice == null ? "" : csvEscape(totalPrice.getFormattedValue()))
					.append(CSV_LINE_SEPARATOR);
		}

		response.getWriter().write(csv.toString());
		response.getWriter().flush();
	}

	/**
	 * Quotes a CSV field if it contains a comma, quote, or newline (order/product names are
	 * buyer/catalog-entered free text and can legitimately contain any of these).
	 */
	private static String csvEscape(final String value)
	{
		if (value == null)
		{
			return "";
		}
		if (value.contains(",") || value.contains("\"") || value.contains("\n"))
		{
			return "\"" + value.replace("\"", "\"\"") + "\"";
		}
		return value;
	}
}
