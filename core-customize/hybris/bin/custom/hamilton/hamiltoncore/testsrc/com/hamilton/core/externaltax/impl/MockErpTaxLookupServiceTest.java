/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.externaltax.impl;

import com.hamilton.core.externaltax.dto.ErpTaxResponseData;

import de.hybris.bootstrap.annotations.UnitTest;
import de.hybris.platform.core.model.c2l.CurrencyModel;
import de.hybris.platform.core.model.order.AbstractOrderEntryModel;
import de.hybris.platform.core.model.order.CartModel;
import de.hybris.platform.core.model.product.ProductModel;
import de.hybris.platform.core.model.user.AddressModel;
import de.hybris.platform.servicelayer.config.ConfigurationService;

import java.math.BigDecimal;
import java.util.Collections;

import org.apache.commons.configuration2.Configuration;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.Mock;
import org.mockito.junit.MockitoJUnitRunner;

import junit.framework.Assert;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;


/**
 * JUnit test suite for {@link MockErpTaxLookupService}.
 * <p>
 * Verifies the deterministic mock behaviour that stands in for the real SAP CPI / D365 real-time tax call
 * until {@code hamilton.erp.tax.cpi.enabled} is switched on (see {@link HamiltonErpTaxLookupServiceSwitch}).
 */
@UnitTest
@RunWith(MockitoJUnitRunner.class)
public class MockErpTaxLookupServiceTest
{
	private static final String CURRENCY_ISO_CODE = "EUR";

	@Mock
	private ConfigurationService configurationService;
	@Mock
	private Configuration configuration;

	private MockErpTaxLookupService mockErpTaxLookupService;

	@Before
	public void setUp()
	{
		given(configurationService.getConfiguration()).willReturn(configuration);

		mockErpTaxLookupService = new MockErpTaxLookupService();
		mockErpTaxLookupService.setConfigurationService(configurationService);
	}

	@Test
	public void testGetTaxesAppliesConfiguredFlatRateToEachLineAndShipping()
	{
		given(configuration.getString("hamilton.erp.tax.mock.standardratepercentage", null)).willReturn("19");

		final CartModel cart = buildCart(BigDecimal.valueOf(100), BigDecimal.valueOf(10));

		final ErpTaxResponseData response = mockErpTaxLookupService.getTaxes(cart);

		Assert.assertEquals(CURRENCY_ISO_CODE, response.getCurrencyIsoCode());
		Assert.assertEquals(1, response.getEntryTaxes().size());
		Assert.assertEquals(new BigDecimal("19.00"), response.getEntryTaxes().get(0).getTaxAmount());
		Assert.assertNotNull(response.getShippingTax());
		Assert.assertEquals(new BigDecimal("1.90"), response.getShippingTax().getTaxAmount());
	}

	@Test
	public void testGetTaxesFallsBackToDefaultRateWhenNotConfigured()
	{
		given(configuration.getString("hamilton.erp.tax.mock.standardratepercentage", null)).willReturn(null);

		final CartModel cart = buildCart(BigDecimal.valueOf(100), BigDecimal.ZERO);

		final ErpTaxResponseData response = mockErpTaxLookupService.getTaxes(cart);

		Assert.assertEquals(new BigDecimal("19.00"), response.getEntryTaxes().get(0).getTaxAmount());
		Assert.assertNull(response.getShippingTax());
	}

	@Test
	public void testGetTaxesFallsBackToDefaultRateWhenConfiguredValueIsInvalid()
	{
		given(configuration.getString("hamilton.erp.tax.mock.standardratepercentage", null)).willReturn("not-a-number");

		final CartModel cart = buildCart(BigDecimal.valueOf(50), BigDecimal.ZERO);

		final ErpTaxResponseData response = mockErpTaxLookupService.getTaxes(cart);

		Assert.assertEquals(new BigDecimal("9.50"), response.getEntryTaxes().get(0).getTaxAmount());
	}

	private CartModel buildCart(final BigDecimal entryNetAmount, final BigDecimal shippingNetAmount)
	{
		final CurrencyModel currency = mock(CurrencyModel.class);
		given(currency.getIsocode()).willReturn(CURRENCY_ISO_CODE);

		final ProductModel product = mock(ProductModel.class);
		given(product.getCode()).willReturn("HW1210-3423");

		final AbstractOrderEntryModel entry = mock(AbstractOrderEntryModel.class);
		given(entry.getEntryNumber()).willReturn(0);
		given(entry.getProduct()).willReturn(product);
		given(entry.getQuantity()).willReturn(1L);
		given(entry.getTotalPrice()).willReturn(entryNetAmount.doubleValue());

		final AddressModel deliveryAddress = mock(AddressModel.class);

		final CartModel cart = mock(CartModel.class);
		given(cart.getCode()).willReturn("00000001");
		given(cart.getCurrency()).willReturn(currency);
		given(cart.getNet()).willReturn(Boolean.TRUE);
		given(cart.getDeliveryAddress()).willReturn(deliveryAddress);
		given(cart.getDeliveryCost()).willReturn(shippingNetAmount.doubleValue());
		given(cart.getEntries()).willReturn(Collections.singletonList(entry));

		return cart;
	}
}
