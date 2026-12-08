/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.facades.customer.impl;

import de.hybris.platform.b2b.model.B2BCustomerModel;
import de.hybris.platform.b2b.model.B2BUnitModel;
import de.hybris.platform.commercefacades.customer.impl.DefaultCustomerFacade;
import de.hybris.platform.commercefacades.user.data.RegisterData;
import de.hybris.platform.commercefacades.verificationtoken.VerificationTokenFacade;
import de.hybris.platform.commercefacades.verificationtoken.data.VerificationInputData;
import de.hybris.platform.commerceservices.customer.DuplicateUidException;
import de.hybris.platform.core.model.user.UserGroupModel;

import java.util.Collections;

import org.springframework.util.Assert;

import static de.hybris.platform.servicelayer.util.ServicesUtil.validateParameterNotNullStandardMessage;


/**
 * User Auth & Role Mgmt EPIC - US_021 (self-registration), re-scoped per explicit direction:
 * <i>"Its a B2B project."</i>, followed by the explicit scope decisions <i>"B2BCustomer/B2BUnit
 * only, no approval flows"</i> and <i>"Keep open self-registration (Recommended)"</i>.
 * <p>
 * Overrides the OOTB {@code register(RegisterData)} (commercefacades'
 * {@link DefaultCustomerFacade}) to create a {@link B2BCustomerModel} instead of a plain
 * {@code CustomerModel}, so buyers created via the storefront's anonymous self-registration form
 * (still the unmodified OOTB Spartacus {@code RegisterComponent} - see
 * {@code js-storefront/src/app/hamilton/auth/OOTB-COVERAGE-NOTES.md}) get the real B2B data model
 * that this project's {@code BaseStore.channel=B2B} implies, instead of the plain accelerator
 * {@code CustomerModel} this codebase previously created (see that same notes file's now-superseded
 * "Architecture note, not a defect" section under US_021).
 * <p>
 * This is a full override of {@code DefaultCustomerFacade#register(RegisterData)} - the same
 * method the plain OOTB self-registration REST path already calls
 * ({@code UsersController -> CustomerFacade.register(...)}) - substituting only the model type
 * created. {@link B2BCustomerModel} is assignable everywhere a {@code CustomerModel} is expected
 * (see {@code b2bcommerce-items.xml}: {@code B2BCustomer extends="Customer"}), so the rest of the
 * OOTB registration pipeline ({@code CustomerAccountService.register(...)}, generically typed to
 * {@code CustomerModel}) needs no further changes.
 * <p>
 * Deliberately does <b>not</b> reuse the vendor's B2B self-registration machinery
 * ({@code b2bacceleratorfacades}' {@code DefaultB2BRegistrationFacade} / {@code b2bocc}'s
 * {@code /orgUsers} endpoint): that facade launches a {@code B2BUserRegistration}
 * {@code WorkflowTemplate}
 * ({@code b2bacceleratorservices/resources/impex/essentialdata-b2bacceleratorservices-workflow.impex})
 * containing a <b>manual</b> {@code B2BRegistrationApproval} action assigned to
 * {@code b2bregistrationapprovergroup} - directly contradicting "no approval flows". Pulling in
 * {@code b2bacceleratorfacades}/{@code b2bocc} would also hard-require
 * {@code b2bapprovalprocess(facades)}, which this extension deliberately does not declare a
 * dependency on (see {@code hamiltonfacades/extensioninfo.xml}).
 * <p>
 * {@link #hamiltonVerificationTokenFacade} is a separate, Hamilton-owned field/property (rather
 * than reusing the parent's) because {@code DefaultCustomerFacade#verificationTokenFacade} is
 * {@code private} with only a public setter and no getter - a subclass cannot read the inherited
 * field directly. Both end up wired to the same {@code defaultVerificationTokenFacade} bean - see
 * {@code hamiltonfacades-spring.xml}.
 */
public class HamiltonCustomerFacade extends DefaultCustomerFacade
{
	/** OOTB b2bcommerce usergroup uid - see essentialdata_1_usergroups.impex ($START_USERRIGHTS block). */
	private static final String B2B_CUSTOMER_USERGROUP_UID = "b2bcustomergroup";

	/** Hamilton-seeded single shared default B2BUnit uid - MUST match b2b-organization.impex. */
	private static final String DEFAULT_B2B_UNIT_UID = "hamilton-self-registered";

	private VerificationTokenFacade hamiltonVerificationTokenFacade;

	@Override
	public void register(final RegisterData registerData) throws DuplicateUidException
	{
		validateParameterNotNullStandardMessage("registerData", registerData);
		Assert.hasText(registerData.getFirstName(), "The field [FirstName] cannot be empty");
		Assert.hasText(registerData.getLastName(), "The field [LastName] cannot be empty");
		Assert.hasText(registerData.getLogin(), "The field [Login] cannot be empty");

		final VerificationInputData registerVerificationData = new VerificationInputData();
		registerVerificationData.setLoginId(registerData.getLogin());
		registerVerificationData.setVerificationTokenId(registerData.getVerificationTokenId());
		registerVerificationData.setVerificationTokenCode(registerData.getVerificationTokenCode());
		getHamiltonVerificationTokenFacade().verifyVerificationToken(registerVerificationData);

		final B2BCustomerModel newCustomer = getModelService().create(B2BCustomerModel.class);
		setCommonPropertiesForRegister(registerData, newCustomer);
		// B2BCustomer.email (b2bcommerce-items.xml) is a mandatory attribute with no default value,
		// unlike plain Customer - the inherited setCommonPropertiesForRegister(...) never sets it
		// (it only sets name/title/uid/sessionLanguage/sessionCurrency), so without this the
		// subsequent CustomerAccountService.register(...) save fails mandatory-attribute validation
		// (surfaced over OCC as a generic ModelSavingError). registerData.getLogin() is the buyer's
		// email address (same value used as the uid) since this storefront's registration form has
		// no separate "email" field.
		newCustomer.setEmail(registerData.getLogin());
		assignB2BOrganization(newCustomer);

		getCustomerAccountService().register(newCustomer, registerData.getPassword());
	}

	/**
	 * Assigns every self-registered buyer to the single shared default {@link B2BUnitModel} (see
	 * {@code b2b-organization.impex} - NEEDS PO CONFIRMATION on multi-org support, since the OOTB
	 * registration form collects no company-name field to key a per-company unit off of) and the
	 * OOTB {@code b2bcustomergroup}. Both are looked up by uid via the inherited (protected)
	 * {@code UserService}, rather than a {@code b2bacceleratorservices} {@code B2BUnitService},
	 * since that service class lives in the excluded {@code b2bacceleratorservices} dependency
	 * chain - {@code UserService.getUserGroupForUID(...)} is the generic, dependency-free OOTB
	 * lookup and already returns the concrete {@code UserGroup} subtype at runtime
	 * ({@code B2BUnit}/{@code B2BUserGroup} both extend {@code UserGroup}).
	 * <p>
	 * NEEDS VERIFICATION: {@code newCustomer.setGroups(...)}'s exact generated signature
	 * (inherited from {@code Principal.groups}) could not be confirmed against real generated
	 * model classes in this sandbox (platform jars are git-ignored, not available here) - re-verify
	 * once buildable, consistent with this project's existing NEEDS VERIFICATION notes on other
	 * unconfirmed generated-model signatures.
	 */
	protected void assignB2BOrganization(final B2BCustomerModel newCustomer)
	{
		final UserGroupModel b2bCustomerGroup = getUserService().getUserGroupForUID(B2B_CUSTOMER_USERGROUP_UID);
		newCustomer.setGroups(Collections.singleton(b2bCustomerGroup));

		final UserGroupModel defaultUnit = getUserService().getUserGroupForUID(DEFAULT_B2B_UNIT_UID);
		if (defaultUnit instanceof B2BUnitModel)
		{
			newCustomer.setDefaultB2BUnit((B2BUnitModel) defaultUnit);
		}
	}

	protected VerificationTokenFacade getHamiltonVerificationTokenFacade()
	{
		return hamiltonVerificationTokenFacade;
	}

	public void setHamiltonVerificationTokenFacade(final VerificationTokenFacade hamiltonVerificationTokenFacade)
	{
		this.hamiltonVerificationTokenFacade = hamiltonVerificationTokenFacade;
	}
}
