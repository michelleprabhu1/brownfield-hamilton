/*
 * Copyright (c) 2021 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.integration.setup;

import static com.hamilton.integration.constants.HamiltonintegrationConstants.PLATFORM_LOGO_CODE;

import de.hybris.platform.core.initialization.SystemSetup;

import java.io.InputStream;

import com.hamilton.integration.constants.HamiltonintegrationConstants;
import com.hamilton.integration.service.HamiltonintegrationService;


@SystemSetup(extension = HamiltonintegrationConstants.EXTENSIONNAME)
public class HamiltonintegrationSystemSetup
{
	private final HamiltonintegrationService hamiltonintegrationService;

	public HamiltonintegrationSystemSetup(final HamiltonintegrationService hamiltonintegrationService)
	{
		this.hamiltonintegrationService = hamiltonintegrationService;
	}

	@SystemSetup(process = SystemSetup.Process.ALL, type = SystemSetup.Type.ESSENTIAL)
	public void createEssentialData()
	{
		hamiltonintegrationService.createLogo(PLATFORM_LOGO_CODE);
	}

	private InputStream getImageStream()
	{
		return HamiltonintegrationSystemSetup.class.getResourceAsStream("/hamiltonintegration/sap-hybris-platform.png");
	}
}
