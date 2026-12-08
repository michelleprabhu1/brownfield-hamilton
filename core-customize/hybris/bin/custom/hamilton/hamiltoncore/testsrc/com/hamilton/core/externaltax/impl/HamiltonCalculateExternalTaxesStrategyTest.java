/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.ErpTaxLookupService;
import com.hamilton.core.externaltax.dto.ErpTaxLineData;
import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.bootstrap.annotations.UnitTest;
import de.hybris.platform.core.model.c2l.CurrencyModel;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.order.CartModel;
import de.hybris.platform.externaltax.ExternalTaxDocument;

import java.math.BigDecimal;
import java.util.Collections;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.Mock;
import org.mockito.junit.MockitoJUnitRunner;

import junit.framework.Assert;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;


/**
 * JUnit test suite for {@link HamiltonCalculateExternalTaxesStrategy}.
 * <p>
 * {@code de.hybris.platform.externaltax.ExternalTaxDocument} is a platform class not vendored as source in
 * this checkout (only its public constructor/setters are known, per the OOTB testsrc example
 * {@code MockCalculateExternalTaxesStrategy}), so this test deliberately does not assert against its internal
 * getters. Instead it verifies the two behaviours that are this strategy's actual responsibility: that it
 * delegates to {@link ErpTaxLookupService} for the given order, and that it always returns a non-null document
 * (empty-but-non-null when the ERP returned no lines) without swallowing lookup failures.
 */
@UnitTest
@RunWith(MockitoJUnitRunner.class)
public class HamiltonCalculateExternalTaxesStrategyTest
{
	@Mock
	private ErpTaxLookupService erpTaxLookupService;

	private HamiltonCalculateExternalTaxesStrategy strategy;

	@Before
	public void setUp()
	{
		strategy = new HamiltonCalculateExternalTaxesStrategy();
		strategy.setErpTaxLookupService(erpTaxLookupService);
	}

	@Test(expected = IllegalStateException.class)
	public void testCalculateExternalTaxesThrowsForNullOrder()
	{
		strategy.calculateExternalTaxes(null);
	}

	@Test
	public void testCalculateExternalTaxesDelegatesToErpTaxLookupServiceForTheGivenOrder()
	{
		final CartModel cart = buildCart();
		given(erpTaxLookupService.getTaxes(cart)).willReturn(buildErpResponse());

		final ExternalTaxDocument result = strategy.calculateExternalTaxes(cart);

		verify(erpTaxLookupService).getTaxes(cart);
		Assert.assertNotNull(result);
	}

	@Test
	public void testCalculateExternalTaxesReturnsNonNullDocumentWhenErpReturnsNoLines()
	{
		final CartModel cart = buildCart();
		final ErpTaxResponseData emptyResponse = new ErpTaxResponseData();
		emptyResponse.setCurrencyIsoCode("EUR");
		emptyResponse.setEntryTaxes(Collections.emptyList());
		given(erpTaxLookupService.getTaxes(cart)).willReturn(emptyResponse);

		final ExternalTaxDocument result = strategy.calculateExternalTaxes(cart);

		Assert.assertNotNull(result);
	}

	@Test(expected = IllegalStateException.class)
	public void testCalculateExternalTaxesPropagatesErpTaxLookupServiceFailures()
	{
		final CartModel cart = buildCart();
		given(erpTaxLookupService.getTaxes(cart))
				.willThrow(new IllegalStateException("CPI destination not configured/active"));

		strategy.calculateExternalTaxes(cart);
	}

	private CartModel buildCart()
	{
		final CurrencyModel currency = mock(CurrencyModel.class);
		given(currency.getIsocode()).willReturn("EUR");

		final AbstractOrderEntryModel entry = mock(AbstractOrderEntryModel.class);
		given(entry.getEntryNumber()).willReturn(0);

		final CartModel cart = mock(CartModel.class);
		given(cart.getCode()).willReturn("00000001");
		given(cart.getCurrency()).willReturn(currency);
		given(cart.getEntries()).willReturn(Collections.singletonList(entry));

		return cart;
	}

	private ErpTaxResponseData buildErpResponse()
	{
		final ErpTaxLineData entryTax = new ErpTaxLineData();
		entryTax.setEntryNumber(0);
		entryTax.setTaxCode("DE-VAT-19");
		entryTax.setTaxRatePercentage(BigDecimal.valueOf(19));
		entryTax.setTaxAmount(new BigDecimal("19.00"));
		entryTax.setCurrencyIsoCode("EUR");

		final ErpTaxLineData shippingTax = new ErpTaxLineData();
		shippingTax.setTaxCode("DE-VAT-19");
		shippingTax.setTaxRatePercentage(BigDecimal.valueOf(19));
		shippingTax.setTaxAmount(new BigDecimal("1.90"));
		shippingTax.setCurrencyIsoCode("EUR");

		final ErpTaxResponseData response = new ErpTaxResponseData();
		response.setCurrencyIsoCode("EUR");
		response.setEntryTaxes(Collections.singletonList(entryTax));
		response.setShippingTax(shippingTax);
		return response;
	}
}
