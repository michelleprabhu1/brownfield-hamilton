/**
 * Hamilton B2B Mega-Menu Configuration
 *
 * Defines the navigation structure for:
 * - Top-level items: Products & Services, Applications, Knowledge Center, Partnering, Company
 * - Utilities: Search, Account, Cart, Quote Requests
 *
 * All content is defined here; the service loads and transforms it.
 * Images are lazy-loaded via URL strings.
 */

export interface PromoCard {
  title: string;
  blurb: string;
  cta: string;
  href: string;
  imageUrl: string; // lazy-loaded
}

export interface NavNode {
  label: string;
  href?: string;
  children?: NavNode[];
  promo?: PromoCard[];
  group?: string; // for "Company" panel grouping
}

export interface MegaMenuConfig {
  topLevel: NavNode[];
  utilities: {
    search: { label: string };
    account: { label: string };
    cart: { label: string; showCount: boolean };
    quote: { label: string; showCount: boolean };
  };
  announcement?: {
    text: string;
    linkText: string;
    linkHref: string;
  };
}

/**
 * Default Hamilton B2B Navigation Structure
 *
 * Products & Services: 4 levels deep with promo cards
 * Applications: 3 levels with promo cards
 * Knowledge Center: 2 levels with "Browse All Resources" + promo cards
 * Partnering: 2 levels
 * Company: 3 levels (grouped: About, Contact, Careers, Events/News/Press, Grants)
 */
export const HAMILTON_MEGA_MENU_CONFIG: MegaMenuConfig = {
  topLevel: [
    {
      label: 'Products & Services',
      href: '/products',
      children: [
        {
          label: 'Automation Platforms',
          href: '/products/automation',
          children: [
            {
              label: 'Lab Automation Platform (LAP)',
              href: '/products/automation/lap',
              children: [
                { label: 'Sample Handling', href: '/products/automation/lap/sample-handling' },
                { label: 'Reagent Management', href: '/products/automation/lap/reagent-mgmt' },
                { label: 'Data Integration', href: '/products/automation/lap/data-integration' },
                { label: 'Quality Control', href: '/products/automation/lap/qc' },
              ],
            },
            {
              label: 'Liquid Handling Robots',
              href: '/products/automation/liquid-handling',
              children: [
                { label: 'Pipetting Stations', href: '/products/automation/liquid-handling/pipetting' },
                { label: 'Multi-Channel Systems', href: '/products/automation/liquid-handling/multi-channel' },
                { label: 'Microplate Handlers', href: '/products/automation/liquid-handling/microplate' },
              ],
            },
            {
              label: 'Plate Readers',
              href: '/products/automation/plate-readers',
              children: [
                { label: 'Fluorescence Readers', href: '/products/automation/plate-readers/fluorescence' },
                { label: 'Absorbance Readers', href: '/products/automation/plate-readers/absorbance' },
                { label: 'Luminescence Readers', href: '/products/automation/plate-readers/luminescence' },
              ],
            },
          ],
        },
        {
          label: 'Sample & Fluid Management',
          href: '/products/sample-fluid',
          children: [
            {
              label: 'Syringes & Needles',
              href: '/products/sample-fluid/syringes',
              children: [
                { label: 'Disposable Syringes', href: '/products/sample-fluid/syringes/disposable' },
                { label: 'Precision Syringes', href: '/products/sample-fluid/syringes/precision' },
              ],
            },
            {
              label: 'Tubing Systems',
              href: '/products/sample-fluid/tubing',
              children: [
                { label: 'PEEK Tubing', href: '/products/sample-fluid/tubing/peek' },
                { label: 'PTFE Tubing', href: '/products/sample-fluid/tubing/ptfe' },
              ],
            },
          ],
        },
        {
          label: 'Software & Services',
          href: '/products/software',
          children: [
            {
              label: 'Laboratory Information Management (LIMS)',
              href: '/products/software/lims',
              children: [
                { label: 'Enterprise LIMS', href: '/products/software/lims/enterprise' },
                { label: 'Cloud LIMS', href: '/products/software/lims/cloud' },
              ],
            },
          ],
        },
      ],
      promo: [
        {
          title: 'Lab Automation Platform',
          blurb: 'Integrate your entire workflow with our unified automation platform.',
          cta: 'Explore LAP',
          href: '/products/automation/lap',
          imageUrl: '/img/Hamilton_PuriFY.avif',
        },
        {
          title: 'Digital Transformation',
          blurb: 'Future-proof your lab with cloud-native LIMS and data integration.',
          cta: 'Learn More',
          href: '/products/software/lims/cloud',
          imageUrl: '/img/Hamilton_PuriFY.avif',
        },
      ],
    },
    {
      label: 'Applications',
      href: '/applications',
      children: [
        {
          label: 'Pharmaceutical',
          href: '/applications/pharma',
          children: [
            { label: 'Drug Discovery', href: '/applications/pharma/discovery' },
            { label: 'Formulation', href: '/applications/pharma/formulation' },
            { label: 'Quality Assurance', href: '/applications/pharma/qa' },
          ],
        },
        {
          label: 'Biotech & Life Sciences',
          href: '/applications/biotech',
          children: [
            { label: 'Cell Therapy', href: '/applications/biotech/cell-therapy' },
            { label: 'Genomics', href: '/applications/biotech/genomics' },
            { label: 'Proteomics', href: '/applications/biotech/proteomics' },
          ],
        },
        {
          label: 'Contract Research',
          href: '/applications/cro',
          children: [
            { label: 'CRO/CMC', href: '/applications/cro/cmc' },
            { label: 'Preclinical Testing', href: '/applications/cro/preclinical' },
          ],
        },
      ],
      promo: [
        {
          title: 'Pharma & Biotech Solutions',
          blurb: 'Accelerate time-to-market with Hamilton automation in drug development.',
          cta: 'View Case Studies',
          href: '/applications/pharma',
          imageUrl: '/img/Hamilton_PuriFY.avif',
        },
      ],
    },
    {
      label: 'Knowledge Center',
      href: '/resources',
      children: [
        { label: 'Browse All Resources', href: '/resources' },
        { label: 'Datasheets', href: '/resources/datasheets' },
        { label: 'Webinars', href: '/resources/webinars' },
        { label: 'White Papers', href: '/resources/white-papers' },
        { label: 'Technical Documents', href: '/resources/technical-docs' },
      ],
      promo: [
        {
          title: 'Resource Library',
          blurb: 'Access the latest datasheets, application notes, and technical guides.',
          cta: 'Browse Resources',
          href: '/resources',
          imageUrl: '/img/Hamilton_PuriFY.avif',
        },
        {
          title: 'Webinar Series',
          blurb: 'Join live expert sessions on lab automation best practices.',
          cta: 'Register Now',
          href: '/resources/webinars',
          imageUrl: '/img/Hamilton_PuriFY.avif',
        },
      ],
    },
    {
      label: 'Partnering',
      href: '/partners',
      children: [
        { label: 'Integration Partners', href: '/partners/integration' },
        { label: 'Solution Partners', href: '/partners/solutions' },
        { label: 'Channel Partners', href: '/partners/channel' },
        { label: 'Reseller Program', href: '/partners/reseller' },
      ],
    },
    {
      label: 'Company',
      href: '/company',
      children: [
        // About group
        { label: 'About Hamilton', href: '/company/about', group: 'About' },
        { label: 'Innovation & R&D', href: '/company/innovation', group: 'About' },
        { label: 'Sustainability', href: '/company/sustainability', group: 'About' },

        // Contact group
        { label: 'Contact Us', href: '/company/contact', group: 'Contact' },
        { label: 'Find a Sales Rep', href: '/company/sales-rep', group: 'Contact' },
        { label: 'Office Locations', href: '/company/locations', group: 'Contact' },

        // Careers group
        { label: 'Careers', href: '/company/careers', group: 'Careers' },
        { label: 'Life at Hamilton', href: '/company/life', group: 'Careers' },

        // Events/News/Press group
        { label: 'News & Press', href: '/company/news', group: 'Events/News' },
        { label: 'Events', href: '/company/events', group: 'Events/News' },
        { label: 'Press Kit', href: '/company/press-kit', group: 'Events/News' },

        // Grants group
        { label: 'Grants & Donations', href: '/company/grants', group: 'Grants' },
      ],
    },
  ],
  utilities: {
    search: { label: 'Search' },
    account: { label: 'Account' },
    cart: { label: 'Cart', showCount: true },
    quote: { label: 'Quote Requests', showCount: true },
  },
  announcement: {
    text: '🔬 New Lab Automation Platform available for early access.',
    linkText: 'Learn More →',
    linkHref: '/products/automation/lap',
  },
};
