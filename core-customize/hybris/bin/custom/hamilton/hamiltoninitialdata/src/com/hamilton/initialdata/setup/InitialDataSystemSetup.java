/*
 * Copyright (c) 2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
package com.hamilton.initialdata.setup;

import de.hybris.platform.commerceservices.dataimport.impl.CoreDataImportService;
import de.hybris.platform.commerceservices.dataimport.impl.SampleDataImportService;
import de.hybris.platform.commerceservices.setup.AbstractSystemSetup;
import de.hybris.platform.commerceservices.setup.data.ImportData;
import de.hybris.platform.commerceservices.setup.events.CoreDataImportedEvent;
import de.hybris.platform.commerceservices.setup.events.SampleDataImportedEvent;
import de.hybris.platform.core.initialization.SystemSetup;
import de.hybris.platform.core.initialization.SystemSetup.Process;
import de.hybris.platform.core.initialization.SystemSetup.Type;
import de.hybris.platform.core.initialization.SystemSetupContext;
import de.hybris.platform.core.initialization.SystemSetupParameter;
import de.hybris.platform.core.initialization.SystemSetupParameterMethod;
import com.hamilton.initialdata.constants.HamiltonInitialDataConstants;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;


/**
 * This class provides hooks into the system's initialization and update processes.
 */
@SystemSetup(extension = HamiltonInitialDataConstants.EXTENSIONNAME)
public class InitialDataSystemSetup extends AbstractSystemSetup
{
	private static final String IMPORT_CORE_DATA = "importCoreData";
	private static final String IMPORT_SAMPLE_DATA = "importSampleData";
	private static final String ACTIVATE_SOLR_CRON_JOBS = "activateSolrCronJobs";

	// Single Germany/EUR/German site+store this phase (US_003) - see hamiltoninitialdata resources
	// under import/coredata/{stores/hamilton, productCatalogs/hamiltonProductCatalog,
	// contentCatalogs/hamiltonContentCatalog}.
	private static final String HAMILTON_STORE_NAME = "hamilton";
	private static final String HAMILTON_PRODUCT_CATALOG_NAME = "hamilton";
	private static final String HAMILTON_CONTENT_CATALOG_NAME = "hamilton";

	private CoreDataImportService coreDataImportService;
	private SampleDataImportService sampleDataImportService;

	/**
	 * Generates the Dropdown and Multi-select boxes for the project data import
	 */
	@Override
	@SystemSetupParameterMethod
	public List<SystemSetupParameter> getInitializationOptions()
	{
		final List<SystemSetupParameter> params = new ArrayList<SystemSetupParameter>();

		params.add(createBooleanSystemSetupParameter(IMPORT_CORE_DATA, "Import Core Data", true));
		params.add(createBooleanSystemSetupParameter(IMPORT_SAMPLE_DATA, "Import Sample Data", true));
		params.add(createBooleanSystemSetupParameter(ACTIVATE_SOLR_CRON_JOBS, "Activate Solr Cron Jobs", true));
		// Add more Parameters here as you require

		return params;
	}

	/**
	 * Implement this method to create initial objects. This method will be called by system creator during
	 * initialization and system update. Be sure that this method can be called repeatedly.
	 * 
	 * @param context
	 *           the context provides the selected parameters and values
	 */
	@SystemSetup(type = Type.ESSENTIAL, process = Process.ALL)
	public void createEssentialData(final SystemSetupContext context)
	{
		// User Auth & Role Mgmt EPIC (US_020-023), re-scoped per explicit direction:
		// "B2BCustomer/B2BUnit only, no approval flows". b2bcommerce ships its own essential data -
		// UserGroup ACL rows for b2bgroup/b2badmingroup/b2bcustomergroup/b2bmanagergroup/
		// b2bapprovergroup (essentialdata_1_usergroups.impex) plus a default UserPriceGroup,
		// SearchRestrictions, and B2BCustomerEmailConstraint (essentialdata_2_b2bcommerce.impex) -
		// but confirmed ships NO SystemSetup class of its own to auto-import either file in a real
		// running system: both are referenced only from b2bcommerce's own unit/integration tests
		// (importCsv(...) calls in testsrc), never from a production ESSENTIAL hook. Importing them
		// explicitly here is required, not optional, for b2bcustomergroup etc. to exist at all -
		// HamiltonCustomerFacade (hamiltonfacades) depends on b2bcustomergroup existing at
		// registration time. See hamiltonfacades/extensioninfo.xml and this extension's own
		// extensioninfo.xml for the b2bcommerce dependency this relies on.
		importImpexFile(context, "/b2bcommerce/impex/essentialdata_1_usergroups.impex", true);
		importImpexFile(context, "/b2bcommerce/impex/essentialdata_2_b2bcommerce.impex", true);
	}

	/**
	 * Implement this method to create data that is used in your project. This method will be called during the system
	 * initialization. <br>
	 * Add import data for each site you have configured
	 *
	 * <pre>
	 * final List<ImportData> importData = new ArrayList<ImportData>();
	 *
	 * final ImportData sampleImportData = new ImportData();
	 * sampleImportData.setProductCatalogName(SAMPLE_PRODUCT_CATALOG_NAME);
	 * sampleImportData.setContentCatalogNames(Arrays.asList(SAMPLE_CONTENT_CATALOG_NAME));
	 * sampleImportData.setStoreNames(Arrays.asList(SAMPLE_STORE_NAME));
	 * importData.add(sampleImportData);
	 *
	 * getCoreDataImportService().execute(this, context, importData);
	 * getEventService().publishEvent(new CoreDataImportedEvent(context, importData));
	 *
	 * getSampleDataImportService().execute(this, context, importData);
	 * getEventService().publishEvent(new SampleDataImportedEvent(context, importData));
	 * </pre>
	 *
	 * @param context
	 *           the context provides the selected parameters and values
	 */
	@SystemSetup(type = Type.PROJECT, process = Process.ALL)
	public void createProjectData(final SystemSetupContext context)
	{
		// US_001 catalog architecture: create the master product catalog first - a Staged-only
		// landing zone for the SAP CPI / D365 ERP product feed. It must exist before we wire the
		// master->store sync job further down. See
		// productCatalogs/hamiltonMasterProductCatalog/catalog.impex for the full rationale.
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/productCatalogs/hamiltonMasterProductCatalog/catalog.impex", true);

		final List<ImportData> importData = new ArrayList<ImportData>();

		final ImportData hamiltonImportData = new ImportData();
		hamiltonImportData.setProductCatalogName(HAMILTON_PRODUCT_CATALOG_NAME);
		hamiltonImportData.setContentCatalogNames(Arrays.asList(HAMILTON_CONTENT_CATALOG_NAME));
		hamiltonImportData.setStoreNames(Arrays.asList(HAMILTON_STORE_NAME));
		importData.add(hamiltonImportData);

		// Core commerce data only: BaseStore/BaseSite/catalogs/tax setup for the single Germany/EUR/
		// German market (US_003, US_004, US_005). This intentionally does NOT configure a native
		// inventory or price-list module - D365 is the system of record for inventory and pricing
		// via the SAP CPI feed, consumed continuously rather than one-time imported (US_001; feed
		// mechanics live under the SAP Integrations / 3P Integrations EPICs, out of scope here).
		// It also does NOT configure CMS/content authoring or governance for storefront marketing
		// content - that stays with CraftCMS, managed by Happy Cog (US_002).
		// As a side effect, this also auto-creates the standard Staged->Online sync job scoped to
		// hamiltonProductCatalog itself (see DefaultSetupSyncJobService / AbstractDataImportService).
		getCoreDataImportService().execute(this, context, importData);
		getEventService().publishEvent(new CoreDataImportedEvent(context, importData));

		// Dynamic Solr search indexing (setup-package request): getCoreDataImportService().execute()
		// above already imported stores/hamilton/solr.impex and solrtrigger.impex, and - as a side
		// effect of CoreDataImportService#importSolrIndex(), same as the Staged->Online sync job noted
		// above - already auto-created the full/update SolrIndexerCronJobs for the "hamiltonIndex"
		// SolrFacetSearchConfig (see solr.impex's $facetSearchConfigName header note). The
		// ACTIVATE_SOLR_CRON_JOBS checkbox declared in getInitializationOptions() was previously never
		// read here - a dead parameter matching the OOTB yacceleratorinitialdata template's own
		// incompleteness - so ticking it had no effect. Wired now: when checked, force-activates both
		// auto-created indexer cron jobs (in addition to solrtrigger.impex's own scheduled Trigger on
		// the update job), matching the same activateSolrIndexerCronJobs(...) pattern OOTB uses
		// elsewhere (e.g. DefaultAddonSampleDataImportService).
		if (getBooleanSystemSetupParameter(context, ACTIVATE_SOLR_CRON_JOBS))
		{
			activateSolrIndexerCronJobs(HAMILTON_STORE_NAME + "Index");
		}

		// US_001 catalog architecture: now that both hamiltonMasterProductCatalog and
		// hamiltonProductCatalog exist, wire the cross-catalog sync job that carries the ERP feed
		// from the master's Staged version into the store catalog's Staged version. See
		// productCatalogs/hamiltonMasterProductCatalog/sync.impex for the full rationale.
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/productCatalogs/hamiltonMasterProductCatalog/sync.impex", true);

		// hamiltonProductCatalog:Staged->Online and hamiltonContentCatalog:Staged->Online "publish to
		// live storefront" sync jobs, defined explicitly (with a known, referenceable job code and a
		// scaffolded-but-inactive Trigger) rather than relied upon as an unwired platform auto-created
		// job - see each file's own class comment for the full rationale. Both catalogs already exist
		// at this point, as a side effect of getCoreDataImportService().execute() above.
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/productCatalogs/hamiltonProductCatalog/sync.impex", true);
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/contentCatalogs/hamiltonContentCatalog/sync.impex", true);

		// US_001: SAP CPI outbound connectivity shell (ConsumedDestination/DestinationTarget/
		// credential) for the order-export leg of the D365-via-CPI integration. Left inactive with a
		// placeholder, non-resolvable URL and no real secret until the integration team confirms
		// endpoints and credentials - see stores/hamilton/sapIntegration.impex for the full rationale
		// and open questions (notably: whether the classic RFC-based sapcore/sapcorejco/
		// sapcoreconfiguration extensions are even needed for a non-SAP, D365 backend).
		importImpexFile(context, "/hamiltoninitialdata/import/coredata/stores/hamilton/sapIntegration.impex", true);

		// Asynchronous ERP Price & Inventory inbound integration (SAP CPI -> D365 -> Commerce), on top
		// of sapcpiproductexchange's own OOTB essential data (InboundPriceRow/InboundOMMStockLevel
		// IntegrationObjects, already auto-imported for that extension - no custom IntegrationObject
		// impex is written here). This file only seeds the least-privilege integration Employee CPI
		// authenticates as - see the file's own header comment for the full rationale, the exposed
		// odata2webservices endpoints, and the open NEEDS INTEGRATION-TEAM CONFIRMATION items
		// (credential rotation, warehouse codes, variant SKU mapping). Same coredata/stores/hamilton/
		// directory and same non-auto-discovered-basename gap as sapIntegration.impex above, so it is
		// imported explicitly here rather than relying on CoreDataImportService's auto-discovery.
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/stores/hamilton/sapInboundPriceStockIntegration.impex", true);

		// Asynchronous ERP Product master-data inbound integration (SAP CPI -> D365 -> Commerce), target
		// catalog hamiltonMasterProductCatalog:Staged, on top of sapcpiproductexchange's own OOTB
		// essential data (InboundProduct/InboundERPVariantProduct/InboundProductFeature
		// IntegrationObjects, already imported via that extension's own essentialdata-*.impex). This
		// file only adds the dedicated sapcpi-product-hamilton Employee CPI authenticates as - see the
		// file's own header comment for the full rationale, the exposed odata2webservices endpoints, and
		// the open NEEDS INTEGRATION-TEAM CONFIRMATION items (credential rotation, least-privilege scope,
		// the ERPVariantProduct-vs-HamiltonVariantProduct architecture fork, and the Category-must-
		// pre-exist-in-master-catalog gap). Same coredata/stores/hamilton/ directory and same
		// non-auto-discovered-basename gap as sapIntegration.impex/sapInboundPriceStockIntegration.impex
		// above, so it is imported explicitly here rather than relying on CoreDataImportService's
		// auto-discovery. Paired with the rootTypes(code)=Product fix now added to
		// productCatalogs/hamiltonMasterProductCatalog/sync.impex's CatalogVersionSyncJob, so product
		// data landed here by this integration actually syncs on into hamiltonProductCatalog:Staged.
		importImpexFile(context,
				"/hamiltoninitialdata/import/coredata/stores/hamilton/sapInboundProductIntegration.impex", true);

		// BUG FIX (US_021 self-registration would fail at runtime): b2b-organization.impex seeds the
		// single shared B2BUnit (uid "hamilton-self-registered") that HamiltonCustomerFacade
		// (hamiltonfacades, com.hamilton.facades.customer.impl) assigns every self-registered buyer
		// to - see that class's Javadoc and this impex file's own header comment for the full
		// rationale. It lives in the same coredata/stores/hamilton/ directory as sapIntegration.impex
		// above and shares its same non-auto-discovered-basename gap (CoreDataImportService only
		// auto-discovers store.impex/solr.impex/solrtrigger.impex by convention), but despite that,
		// no explicit importImpexFile(...) call for it was ever actually added here - OOTB-COVERAGE-
		// NOTES.md (US_021) and this file's own header comment both describe it as already wired in,
		// which was inaccurate. Without this import, the B2BUnit referenced by
		// HamiltonCustomerFacade#assignB2BOrganization(...) would not exist on a real
		// initialize/update, and every self-registration attempt would fail. Safe to import here,
		// after createEssentialData() (always runs first) has already created b2bcustomergroup via
		// essentialdata_1_usergroups.impex/essentialdata_2_b2bcommerce.impex - B2BUnit has no
		// catalog/site/currency dependency of its own.
		importImpexFile(context, "/hamiltoninitialdata/import/coredata/stores/hamilton/b2b-organization.impex", true);

		// Sample data (including sample product prices/stock levels and sample CMS marketing
		// content) is local-dev/demo convenience only, gated behind the "Import Sample Data"
		// checkbox below. It must stay OFF in any environment where D365 (pricing/inventory) or
		// CraftCMS (marketing content) is the live system of record. Sample products are imported
		// directly into hamiltonProductCatalog, bypassing the master catalog - this is dev/demo
		// convenience data, not ERP-fed data, so it does not belong in the master landing zone.
		getSampleDataImportService().execute(this, context, importData);
		getEventService().publishEvent(new SampleDataImportedEvent(context, importData));

		// Supplementary real-catalog sample products (~50, sourced from a hamiltoncompany.com product
		// export) under productCatalogs/hamiltonProductCatalog/. Unlike categories.impex/products.impex/
		// products_en.impex/products-prices.impex/products-stocklevels.impex above - whose basenames
		// ("categories", "products", "products-prices", "products-stocklevels", etc.) match the
		// hardcoded accelerator convention that SampleDataImportService auto-discovers per catalog -
		// these files use the distinct basename "products-hamiltoncompany-import*" precisely so they
		// stay clearly separated from, and never collide with, the original 10-product baseline. That
		// distinct name means they are NOT auto-discovered, exactly the same gap already documented
		// above for cms-navigation.impex, so they are imported explicitly here, after
		// getSampleDataImportService().execute(...) has created the Category data
		// ($supercategories/leaf codes) they reference.
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamiltoncompany-import.impex",
				true);
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamiltoncompany-import_en.impex",
				true);
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamiltoncompany-import-prices.impex",
				true);
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamiltoncompany-import-stocklevels.impex",
				true);

		// "hamilton" contract-pricing demo tier (UserPriceGroup + UserGroup, both code/uid
		// "hamilton") plus a 10%-off PriceRow per existing sample product/variant, scoped to that
		// UserPriceGroup - consumed by the existing CartEntryContractPricingPopulator, closing the
		// "No UserPriceGroup rows exist yet" gap flagged in products-prices.impex's own header
		// comment. Must run after both getSampleDataImportService().execute(...) above (creates the
		// 10 base products-prices.impex products/PriceRows) and the products-hamiltoncompany-import-
		// prices.impex import immediately above (creates the ~63 real-catalog products/variants/
		// PriceRows this file also adds a discounted PriceRow to) - see that file's own header
		// comment for the full rationale and the Europe1PricesTranslator grammar used.
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamilton-usergroup-prices.impex",
				true);

		// Sample classification attribute values (syringe volume/needle type/configuration, color-band
		// color/pack quantity, dummy-sensor length/type) for the 15 real HamiltonVariantProduct SKUs
		// across the 3 known multi-variant families - schema (ClassificationClass/Attribute/
		// ClassAttributeAssignment) lives in categories-classifications.impex (auto-imported earlier by
		// getSampleDataImportService().execute(...) above), but the literal per-SKU VALUES must be
		// imported here, after the HamiltonVariantProduct rows above actually exist, and before the
		// sync pass below so these values get promoted Staged->Online along with everything else in
		// this batch. See that file's own header comment for the full rationale.
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/productCatalogs/hamiltonProductCatalog/products-hamiltoncompany-classification-values.impex",
				true);

		// BUG FIX (HamiltonVariantProduct never appearing in hamiltonProductCatalog:Online after
		// initialization): getSampleDataImportService().execute(...) above (line ~189) already runs
		// its OWN synchronous Staged->Online sync internally - de.hybris.platform.commerceservices.
		// dataimport.impl.SampleDataImportService.execute() unconditionally calls importAllData(...,
		// true), which calls AbstractDataImportService.synchronizeProductCatalog(..., true), which
		// calls SetupSyncJobService.executeCatalogSyncJob(catalogId) - a real, synchronous
		// CronJobService.performCronJob(job, true) call that bypasses the sync.impex Trigger's
		// active=false flag entirely (confirmed by reading
		// commerceservices/src/de/hybris/platform/commerceservices/setup/impl/DefaultSetupSyncJobService.java
		// and .../dataimport/impl/SampleDataImportService.java in bin/modules/commerce-services).
		// That sync pass, however, runs and completes BEFORE the products-hamiltoncompany-import*.impex
		// files above are imported - so every product row those files write (base products and their
		// HamiltonVariantProduct variant SKUs alike) lands in hamiltonProductCatalog:Staged only, with
		// no further sync ever running against it: the sync.impex Trigger is deliberately left inactive
		// pending PO/business confirmation of an unattended cadence (see that file's own header comment),
		// so nothing else promotes this second batch to Online.
		// Fix: explicitly run a second synchronous sync pass now that this batch's data (including
		// HamiltonVariantProduct rows, covered by sync.impex's rootTypes=Product) is fully in Staged.
		// executeCatalogSyncJob(...) is inherited from AbstractSystemSetup (which this class already
		// extends) and takes the real Catalog id ("hamiltonProductCatalog"), NOT the
		// HAMILTON_PRODUCT_CATALOG_NAME ("hamilton") base name used for ImportData/CoreDataImportService -
		// confirmed against DefaultSetupSyncJobService#getSyncJobForCatalogAndQualifier, which resolves
		// catalogId straight through to CatalogVersionService#getCatalogVersion(catalogId, "Staged"/"Online").
		// This re-uses the SAME sync job/config already defined in
		// productCatalogs/hamiltonProductCatalog/sync.impex (createProductCatalogSyncJob is a no-op once
		// that job exists), so it does not create a duplicate job or otherwise touch the Trigger's
		// still-inactive scheduled cadence - it only forces one extra on-demand run during initialization/
		// update, same as manually clicking "Synchronize" in HAC/Backoffice.
		executeCatalogSyncJob(context, "hamiltonProductCatalog");

		// Site navigation (header/footer nav trees, category links, and the CategoryNavigationComponent /
		// FooterNavigationComponent wired into NavigationBarSlot/FooterSlot) built from hamiltonContentCatalog's
		// own real Category data, so it belongs in the sample-data tier and must be imported only after the
		// getSampleDataImportService().execute(...) call above has created those Category items. NOTE: unlike
		// cms-content.impex, this file is NOT auto-imported by SampleDataImportService - that OOTB service
		// (de.hybris.platform.commerceservices.dataimport.impl) only auto-discovers a hardcoded list of base
		// filenames for content catalogs (cms-content, cms-responsive-content, email-content) plus their
		// language-suffixed variants for each active Language. cms-navigation.impex/cms-navigation_de.impex use a
		// different base name and are therefore invisible to that mechanism, exactly like sync.impex and
		// sapIntegration.impex above - so, following the same established pattern, they are imported explicitly here.
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/contentCatalogs/hamiltonContentCatalog/cms-navigation.impex", true);
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/contentCatalogs/hamiltonContentCatalog/cms-navigation_de.impex",
				true);

		// Full component copy from powertools-spaContentCatalog's own real sample data (per explicit
		// request: copy ALL of its components into hamiltonContentCatalog without overwriting or
		// deleting anything hamiltonContentCatalog already has, including existing slot associations).
		// Every ContentSlot;cmsComponents row in this file uses [mode=append] rather than the source's
		// default replace semantics specifically so it cannot clobber the NavigationBarSlot/FooterSlot
		// bindings cms-navigation.impex just set above - see that file's own header comment for the
		// full rationale, including the rows deliberately excluded (a destructive REMOVE ContentPage,
		// a CMSSite preview update hardcoding nonexistent hamiltonProductCatalog codes, and 3 pages
		// built on a PageTemplate that was never cloned into this catalog). Imported after
		// cms-navigation.impex, same different-basename gap as above, so not auto-discovered by
		// SampleDataImportService.
		importImpexFile(context,
				"/hamiltoninitialdata/import/sampledata/contentCatalogs/hamiltonContentCatalog/cms-content-powertools-components.impex",
				true);

		// BUG FIX (/pages OCC endpoint returning content pages with blank/empty ContentSlots): same
		// timing gap as the hamiltonProductCatalog fix above. getSampleDataImportService().execute(...)
		// (line ~189) already runs its own synchronous hamiltonContentCatalog Staged->Online sync
		// internally (SampleDataImportService.execute() unconditionally syncs both the product catalog
		// AND every catalog named in ImportData#setContentCatalogNames(), via the same
		// SetupSyncJobService.executeCatalogSyncJob(...) call documented above) - but that sync pass
		// runs and completes BEFORE cms-navigation.impex/cms-navigation_de.impex and
		// cms-content-powertools-components.impex are imported just above. Those files are where the
		// actual ContentSlot -> cmsComponents associations (and the copied powertools components
		// themselves) get written into hamiltonContentCatalog:Staged, so without a second sync pass
		// none of that ever reaches hamiltonContentCatalog:Online - the /pages API then returns real
		// ContentPage/ContentSlot structure (synced earlier, from cms-content.impex et al. via
		// SampleDataImportService's own auto-discovery) but with every slot's components list empty,
		// exactly matching the reported symptom. This also could not have worked even if it ran at the
		// right time, until the sibling fix in this catalog's own sync.impex (previously empty
		// rootTypes -> zero items ever synced, regardless of timing) - both root causes had to be
		// fixed together. Re-uses the same sync job already defined in
		// contentCatalogs/hamiltonContentCatalog/sync.impex, so this does not create a duplicate job or
		// touch that job's still-inactive scheduled Trigger cadence - it only forces one extra
		// on-demand run during initialization/update, same as manually clicking "Synchronize" in
		// HAC/Backoffice.
		executeCatalogSyncJob(context, "hamiltonContentCatalog");
	}

	public CoreDataImportService getCoreDataImportService()
	{
		return coreDataImportService;
	}

	public void setCoreDataImportService(final CoreDataImportService coreDataImportService)
	{
		this.coreDataImportService = coreDataImportService;
	}

	public SampleDataImportService getSampleDataImportService()
	{
		return sampleDataImportService;
	}

	public void setSampleDataImportService(final SampleDataImportService sampleDataImportService)
	{
		this.sampleDataImportService = sampleDataImportService;
	}
}
