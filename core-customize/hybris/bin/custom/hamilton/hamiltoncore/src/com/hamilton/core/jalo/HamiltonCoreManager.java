/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.jalo;

import de.hybris.platform.jalo.JaloSession;
import de.hybris.platform.jalo.extension.ExtensionManager;
import com.hamilton.core.constants.HamiltonCoreConstants;
import com.hamilton.core.setup.CoreSystemSetup;


/**
 * Do not use, please use {@link CoreSystemSetup} instead.
 * 
 */
public class HamiltonCoreManager extends GeneratedHamiltonCoreManager
{
	public static final HamiltonCoreManager getInstance()
	{
		final ExtensionManager em = JaloSession.getCurrentSession().getExtensionManager();
		return (HamiltonCoreManager) em.getExtension(HamiltonCoreConstants.EXTENSIONNAME);
	}
}
