/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.fulfilmentprocess.jalo;

import de.hybris.platform.jalo.JaloSession;
import de.hybris.platform.jalo.extension.ExtensionManager;
import com.hamilton.fulfilmentprocess.constants.HamiltonFulfilmentProcessConstants;

public class HamiltonFulfilmentProcessManager extends GeneratedHamiltonFulfilmentProcessManager
{
	public static final HamiltonFulfilmentProcessManager getInstance()
	{
		ExtensionManager em = JaloSession.getCurrentSession().getExtensionManager();
		return (HamiltonFulfilmentProcessManager) em.getExtension(HamiltonFulfilmentProcessConstants.EXTENSIONNAME);
	}
	
}
