import { NgModule } from '@angular/core';
import { AnonymousConsentsModule, AuthConfigService, AuthModule, CostCenterOccModule, ExternalRoutesModule, ProductModule, ProductOccModule, provideFeatureToggles,
  UserModule,
  UserOccModule,
} from '@spartacus/core';
import { AnonymousConsentManagementBannerModule, AnonymousConsentsDialogModule, BannerCarouselModule, BannerModule, BreadcrumbModule, CategoryNavigationModule,
  CmsParagraphModule, ConsentManagementModule, FooterNavigationModule, HamburgerMenuModule, HomePageEventModule, LinkModule,
  LoginRouteModule,
  LogoutModule,
  MyAccountV2Module,
  MyCouponsModule,
  MyInterestsModule,
  NavigationEventModule,
  NavigationModule,
  NotificationPreferenceModule,
  PageTitleModule,
  PaymentMethodsModule,
  PDFModule,
  ProductCarouselModule,
  ProductDetailsPageModule,
  ProductFacetNavigationModule,
  ProductImagesModule,
  ProductIntroModule,
  ProductListingPageModule,
  ProductListModule,
  ProductPageEventModule,
  ProductReferencesModule,
  ProductSummaryModule,
  ProductTabsModule,
  ScrollToTopModule,
  SearchBoxModule,
  SiteContextSelectorModule,
  SiteThemeSwitcherModule,
  StockNotificationModule,
  TabParagraphContainerModule,
  VideoModule,
} from '@spartacus/storefront';
import { UserFeatureModule } from './features/user/user-feature.module';
import { CartBaseFeatureModule } from './features/cart/cart-base-feature.module';
import { CartSavedCartFeatureModule } from './features/cart/cart-saved-cart-feature.module';
import { WishListFeatureModule } from './features/cart/wish-list-feature.module';
import { CartQuickOrderFeatureModule } from './features/cart/cart-quick-order-feature.module';
import { CartImportExportFeatureModule } from './features/cart/cart-import-export-feature.module';
import { OrderFeatureModule } from './features/order/order-feature.module';
import { CheckoutFeatureModule } from './features/checkout/checkout-feature.module';
import { PersonalizationFeatureModule } from './features/tracking/personalization-feature.module';
import { StoreFinderFeatureModule } from './features/storefinder/store-finder-feature.module';
import { AsmFeatureModule } from './features/asm/asm-feature.module';
import { AsmCustomer360FeatureModule } from './features/asm/asm-customer360-feature.module';
import { SmartEditFeatureModule } from './features/smartedit/smart-edit-feature.module';
import { ProductVariantsFeatureModule } from './features/product/product-variants-feature.module';
import { ProductImageZoomFeatureModule } from './features/product/product-image-zoom-feature.module';
// B2B Organization Features
import { AdministrationWrapperModule } from './features/organization/administration-wrapper.module';
import { OrganizationAccountSummaryFeatureModule } from './features/organization/organization-account-summary-feature.module';
import { OrganizationAdministrationFeatureModule } from './features/organization/organization-administration-feature.module';
import { OrganizationOrderApprovalFeatureModule } from './features/organization/organization-order-approval-feature.module';
import { OrganizationUnitOrderFeatureModule } from './features/organization/organization-unit-order-feature.module';
import { OrganizationUserRegistrationFeatureModule } from './features/organization/organization-user-registration-feature.module';
import { OrganizationUserRegistrationWrapperModule } from './features/organization/organization-user-registration-wrapper.module';
// B2B Quote Feature
import { QuoteFeatureModule } from './features/quote/quote-feature.module';
import { SiteAwareConfigService } from '../config/site-aware-config.service';
import { DynamicAuthConfigService } from '../config/dynamic-auth-config.service';
// Hamilton custom Cart EPIC (US_123 - US_129)
import { HamiltonCartFeatureModule } from '../hamilton/cart/hamilton-cart-feature.module';
// Hamilton custom Checkout EPIC (US_130 - US_138)
import { HamiltonCheckoutFeatureModule } from '../hamilton/checkout/hamilton-checkout-feature.module';
// Hamilton custom PDP EPIC (US_123 - Add to Favorites / login prompt)
import { HamiltonPdpFeatureModule } from '../hamilton/pdp/hamilton-pdp-feature.module';
// Hamilton custom Product Comparison EPIC (US_118 - US_121)
import { HamiltonProductComparisonFeatureModule } from '../hamilton/product-comparison/hamilton-product-comparison-feature.module';

@NgModule({
  declarations: [],
  imports: [
    // ========== CORE FEATURES ==========
    AuthModule.forRoot(),
    LogoutModule,
    LoginRouteModule,
    HamburgerMenuModule,
    SiteContextSelectorModule,
    LinkModule,
    BannerModule,
    CmsParagraphModule,
    TabParagraphContainerModule,
    BannerCarouselModule,
    CategoryNavigationModule,
    NavigationModule,
    FooterNavigationModule,
    BreadcrumbModule,
    ScrollToTopModule,
    PageTitleModule,
    VideoModule,
    PDFModule,
    SiteThemeSwitcherModule,
    UserModule,
    UserOccModule,
    PaymentMethodsModule,
    NotificationPreferenceModule,
    MyInterestsModule,
    MyAccountV2Module,
    StockNotificationModule,
    ConsentManagementModule,
    MyCouponsModule,
    AnonymousConsentsModule.forRoot(),
    AnonymousConsentsDialogModule,
    AnonymousConsentManagementBannerModule,
    ProductModule.forRoot(),
    ProductOccModule,
    ProductDetailsPageModule,
    ProductListingPageModule,
    ProductListModule,
    SearchBoxModule,
    ProductFacetNavigationModule,
    ProductTabsModule,
    ProductCarouselModule,
    ProductReferencesModule,
    ProductImagesModule,
    ProductSummaryModule,
    ProductIntroModule,
    CostCenterOccModule,
    NavigationEventModule,
    HomePageEventModule,
    ProductPageEventModule,
    ExternalRoutesModule.forRoot(),
    UserFeatureModule,
    CartBaseFeatureModule,
    CartSavedCartFeatureModule,
    WishListFeatureModule,
    
    // ========== B2B FEATURES ==========
    // Quick order and import/export
    CartQuickOrderFeatureModule,
    CartImportExportFeatureModule,
    // Organization management
    AdministrationWrapperModule,
    OrganizationAccountSummaryFeatureModule,
    OrganizationAdministrationFeatureModule,
    OrganizationOrderApprovalFeatureModule,
    OrganizationUnitOrderFeatureModule,
    OrganizationUserRegistrationFeatureModule,
    OrganizationUserRegistrationWrapperModule,
    // Quote management
    QuoteFeatureModule,
    
    // ========== ADDITIONAL FEATURES ==========
    OrderFeatureModule,
    CheckoutFeatureModule,
    PersonalizationFeatureModule,
    StoreFinderFeatureModule,
    AsmFeatureModule,
    AsmCustomer360FeatureModule,
    SmartEditFeatureModule,
    ProductVariantsFeatureModule,
    ProductImageZoomFeatureModule,

    // ========== HAMILTON CUSTOM FEATURES ==========
    HamiltonCartFeatureModule,
    HamiltonCheckoutFeatureModule,
    HamiltonPdpFeatureModule,
    HamiltonProductComparisonFeatureModule,
  ],
  providers: [provideFeatureToggles({
      alignNavigationMenuWithHeader: true,
      a11yKeyboardAccessibleZoom: true,
      a11yPreventCartItemsFormRedundantRecreation: true,
      a11yStoreFinderLabel: true,
      // B2B feature toggle for registration component
      a11yB2BRegisterComponent: true,
      a11yLinkBtnsToTertiaryBtns: true,
      a11yAddPaddingToCarouselPanel: true,
      a11yNgSelectUnicodeCarets: true,
      a11yPreventWindowsHighContrastOverride: true,
      readMoreDirective: true,
      productListItemSummaryReadMore: true,
      productReviewCharactersLeft: true,
      a11yConfiguratorOverviewHeaderVPC: true,
      a11yFutureStockAccordionAriaControls: true,
      storeFinderFacadeCleanup: true,
      defaultProductPageRouteAllowsNoProductName: true,
      consistentSizeProductCards: true,
      reserveHorizontalSpaceStarRating: true,
      topProgressBarUseTransformAnimation: true,
      disableCxPageSlotMarginAnimation: true,
      productCarouselScrolling: true,
      cdsLoginEventsToken: true,
      createMediaPreconnectLink: true,
      unifiedDefaultHeaderSlotsAcrossBreakpoints: true,
      reserveSpaceForImagesOnPdpAndPlp: true,
      lazyLoadImagesByDefault: true,
      authorizationCodeFlowByDefault: true,
      incrementProcessesCountForMergeCart: true,
      dispatchLoginActionOnlyWhenTokenReceived: true,
      defaultLayoutConfigWithoutPageFold: true,
      navigationMenuCloseOnSameLinkClick: true,
      enablePasswordExpiredErrorTranslation: true,
      enableQuotePurchaseOrderNumber: true,
      enableReturnOrderReturnableQuantityConsigmentFallback: true,
      enableMediaPrefix: true,
      a11yCustomerTicketingVisualFocusFix: true,
      a11yFacetFilterByLabel: true,
      removeDuplicatedOrderHistoryHeader: true,
      a11yCardNotificationMessage: true,
      enableB2BUnitSearch: true,
      enableB2BCostCenterSearch: true,
      enableB2BCustomerSearch: true,
      a11yCarouselPreventNavigationFocus: true,
      a11yNgSelectReadonlyInputValue: true,
      a11yPasswordVisibilityToggle: true,
      showOnlyActiveCurrencies: true,
      a11yAddedToCartDialogHeading: true,
      a11yListSemanticsForFacets: true,
      a11yCartItemListHideEmptyOutlets: true,
      a11yReviewsKeyboardControls: true,
      a11yCartQuickOrderFormEnableSubmitAndAddValidation: true,
      a11yConsentManagementFocusPreservation: true,
      a11yVocalizeDropdownItemCount: true,
      useEnhancedSecurePasswordValidators: true,
      enableRemoveVoucherEndpoint: true,
      showSortFieldsOnlyAtTop: true,
      showRequiredAsterisks: true,
      enableExpiredRefreshTokenHandlers: true,
      enableCartReloadOnContextChange: true,
      opfPaymentVerificationCheckProcessingCartOnErrorOnly: true,
          // Dynamic site-aware services
          
    }),
  ],
})
export class SpartacusFeaturesModule { }
