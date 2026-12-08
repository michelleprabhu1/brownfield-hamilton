/*
 * Copyright (c) 2026 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.core.email;

import de.hybris.platform.acceleratorservices.email.impl.DefaultEmailGenerationService;
import de.hybris.platform.acceleratorservices.model.cms2.pages.EmailPageModel;
import de.hybris.platform.acceleratorservices.model.cms2.pages.EmailPageTemplateModel;
import de.hybris.platform.acceleratorservices.model.email.EmailAddressModel;
import de.hybris.platform.acceleratorservices.model.email.EmailMessageModel;
import de.hybris.platform.acceleratorservices.process.email.context.AbstractEmailContext;
import de.hybris.platform.core.model.order.AbstractOrderModel;
import de.hybris.platform.core.model.order.OrderModel;
import de.hybris.platform.orderprocessing.model.OrderProcessModel;
import de.hybris.platform.processengine.model.BusinessProcessModel;

import java.io.StringWriter;
import java.util.ArrayList;
import java.util.List;

import org.apache.commons.lang3.StringUtils;
import org.apache.commons.lang3.builder.ReflectionToStringBuilder;
import org.apache.log4j.Logger;
import org.springframework.util.Assert;


/**
 * Checkout EPIC (US_135). Extends the OOTB {@link DefaultEmailGenerationService} to additionally CC every
 * address the buyer entered into {@link AbstractOrderModel#getAdditionalConfirmationEmails()} when
 * generating the order-confirmation email, on top of the buyer's own account email (which the OOTB
 * {@code toEmails} list already covers via {@code emailContext.getToEmail()}).
 * <p>
 * {@link DefaultEmailGenerationService#createEmailMessage(String, String, AbstractEmailContext)} - the
 * confirmed extension point for CC recipients (see {@code EmailService.createEmailMessage(toEmails,
 * ccEmails, bccEmails, ...)}, read directly from the vendored acceleratorservices source) - only receives
 * the already-built {@link AbstractEmailContext}, which has no reference back to the {@link OrderModel}.
 * {@link DefaultEmailGenerationService#generate(BusinessProcessModel, EmailPageModel)} DOES receive the
 * {@link BusinessProcessModel} (here, an {@link OrderProcessModel}) directly, so this class overrides
 * {@code generate(...)} instead - intentionally re-implementing its body (rather than storing the
 * businessProcessModel on an instance field for createEmailMessage to read back) to avoid any
 * thread-safety risk, since {@code emailGenerationService} is a singleton-scoped Spring bean and multiple
 * order-confirmation processes can run concurrently.
 * <p>
 * Wired in as the {@code emailGenerationService} bean alias override - see hamiltoncore-spring.xml.
 */
public class HamiltonEmailGenerationService extends DefaultEmailGenerationService
{
	private static final Logger LOG = Logger.getLogger(HamiltonEmailGenerationService.class);

	@Override
	public EmailMessageModel generate(final BusinessProcessModel businessProcessModel, final EmailPageModel emailPageModel)
	{
		final List<String> additionalConfirmationEmails = extractAdditionalConfirmationEmails(businessProcessModel);

		if (additionalConfirmationEmails.isEmpty())
		{
			// No extra recipients requested for this order (the common case) - defer to the OOTB
			// behaviour untouched.
			return super.generate(businessProcessModel, emailPageModel);
		}

		Assert.notNull(emailPageModel, "EmailPageModel cannot be null");
		Assert.isInstanceOf(EmailPageTemplateModel.class, emailPageModel.getMasterTemplate(),
				"MasterTemplate associated with EmailPageModel should be EmailPageTemplate");

		final EmailPageTemplateModel emailPageTemplateModel = (EmailPageTemplateModel) emailPageModel.getMasterTemplate();
		final de.hybris.platform.commons.model.renderer.RendererTemplateModel bodyRenderTemplate = emailPageTemplateModel
				.getHtmlTemplate();
		Assert.notNull(bodyRenderTemplate, "HtmlTemplate associated with MasterTemplate of EmailPageModel cannot be null");
		final de.hybris.platform.commons.model.renderer.RendererTemplateModel subjectRenderTemplate = emailPageTemplateModel
				.getSubject();
		Assert.notNull(subjectRenderTemplate, "Subject associated with MasterTemplate of EmailPageModel cannot be null");

		final AbstractEmailContext<BusinessProcessModel> emailContext = getEmailContextFactory().create(businessProcessModel,
				emailPageModel, bodyRenderTemplate);

		if (emailContext == null)
		{
			LOG.error("Failed to create email context for businessProcess [" + businessProcessModel + "]");
			throw new IllegalStateException("Failed to create email context for businessProcess [" + businessProcessModel + "]");
		}

		if (!validate(emailContext))
		{
			LOG.error("Email context for businessProcess [" + businessProcessModel + "] is not valid: "
					+ ReflectionToStringBuilder.toString(emailContext));
			throw new IllegalStateException("Email context for businessProcess [" + businessProcessModel + "] is not valid: "
					+ ReflectionToStringBuilder.toString(emailContext));
		}

		final StringWriter subject = new StringWriter();
		getRendererService().render(subjectRenderTemplate, emailContext, subject);

		final StringWriter body = new StringWriter();
		getRendererService().render(bodyRenderTemplate, emailContext, body);

		final EmailMessageModel emailMessageModel = createEmailMessage(subject.toString(), body.toString(), emailContext,
				additionalConfirmationEmails);

		if (LOG.isDebugEnabled())
		{
			LOG.debug("Email Subject: " + emailMessageModel.getSubject());
			LOG.debug("Email Body: " + emailMessageModel.getBody());
			LOG.debug("Additional CC recipients (US_135): " + additionalConfirmationEmails);
		}

		return emailMessageModel;
	}

	/**
	 * Same as the OOTB {@code createEmailMessage(String, String, AbstractEmailContext)}, but additionally
	 * populates the {@code ccEmails} argument of {@code EmailService.createEmailMessage(...)} (always
	 * passed empty by the OOTB implementation) from the buyer-entered extra recipient list.
	 */
	protected EmailMessageModel createEmailMessage(final String emailSubject, final String emailBody,
			final AbstractEmailContext<BusinessProcessModel> emailContext, final List<String> ccEmailAddresses)
	{
		final List<EmailAddressModel> toEmails = new ArrayList<>();
		final EmailAddressModel toAddress = getEmailService().getOrCreateEmailAddressForEmail(emailContext.getToEmail(),
				emailContext.getToDisplayName());
		toEmails.add(toAddress);

		final List<EmailAddressModel> ccEmails = new ArrayList<>();
		for (final String ccEmailAddress : ccEmailAddresses)
		{
			if (StringUtils.isNotBlank(ccEmailAddress))
			{
				ccEmails.add(getEmailService().getOrCreateEmailAddressForEmail(ccEmailAddress.trim(), ccEmailAddress.trim()));
			}
		}

		final EmailAddressModel fromAddress = getEmailService().getOrCreateEmailAddressForEmail(emailContext.getFromEmail(),
				emailContext.getFromDisplayName());

		return getEmailService().createEmailMessage(toEmails, ccEmails, new ArrayList<EmailAddressModel>(), fromAddress,
				emailContext.getFromEmail(), emailSubject, emailBody, null);
	}

	/**
	 * Resolves the order-confirmation process's {@link OrderModel} (when {@code businessProcessModel} is an
	 * {@link OrderProcessModel}, as the {@code orderConfirmationEmailProcess} always is - see
	 * OrderConfirmationEventListener) and splits its comma-separated
	 * {@code additionalConfirmationEmails} attribute into a trimmed, non-blank address list.
	 * Returns an empty list for any other process type/missing order/blank attribute.
	 */
	protected List<String> extractAdditionalConfirmationEmails(final BusinessProcessModel businessProcessModel)
	{
		if (!(businessProcessModel instanceof OrderProcessModel))
		{
			return new ArrayList<>();
		}

		final OrderModel order = ((OrderProcessModel) businessProcessModel).getOrder();
		if (order == null || StringUtils.isBlank(order.getAdditionalConfirmationEmails()))
		{
			return new ArrayList<>();
		}

		final List<String> result = new ArrayList<>();
		for (final String address : order.getAdditionalConfirmationEmails().split(","))
		{
			if (StringUtils.isNotBlank(address))
			{
				result.add(address.trim());
			}
		}
		return result;
	}
}
