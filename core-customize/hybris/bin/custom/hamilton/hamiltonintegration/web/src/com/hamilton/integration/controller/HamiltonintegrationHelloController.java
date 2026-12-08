/*
 * Copyright (c) 2021 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.integration.controller;

import static com.hamilton.integration.constants.HamiltonintegrationConstants.PLATFORM_LOGO_CODE;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import com.hamilton.integration.service.HamiltonintegrationService;


@Controller
public class HamiltonintegrationHelloController
{
	@Autowired
	private HamiltonintegrationService hamiltonintegrationService;

	@GetMapping("/")
	public String printWelcome(final ModelMap model)
	{
		model.addAttribute("logoUrl", hamiltonintegrationService.getHybrisLogoUrl(PLATFORM_LOGO_CODE));
		return "welcome";
	}
}
