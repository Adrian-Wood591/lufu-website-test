export interface SocialLinkItem {
  platform: string;
  url: string;
}

export interface SocialAccounts {
  facebook?: string;
  youtube?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
}

export interface SiteSettingsData {
  brandName: string;
  tagline: string;
  businessEmail: string;
  whatsappNumber: string;
  companyAddress: string;
  workingHours: string;
  companyIntro: string;
  companyIntroPlaceholder: string;
  ga4MeasurementId: string;
  socialAccounts?: SocialAccounts;
  socialLinks?: SocialLinkItem[];
  footerCopyright?: string;
  defaultOgImageUrl?: string;
}

export interface ResourceFileItem {
  slug: string;
  resourceType: "brochure" | "technical_sheet" | "video";
  title: string;
  summary: string;
  fileUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
}

export interface TechnicalSpecItem {
  specKey: string;
  group: string;
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
}

export interface ProductFeatureItem {
  category?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ProductConfigurationItem {
  name: string;
  description?: string;
  highlights?: string[];
}

export interface ProductVideoItem {
  title: string;
  videoUrl: string;
  duration?: string;
  thumbnailUrl?: string;
  thumbnailAlt?: string;
}

export interface ProductMachineInAction {
  workingPrinciple?: string;
  videos?: ProductVideoItem[];
  processDiagramUrl?: string;
  processDiagramAlt?: string;
  applicationPhotos?: { url: string; alt: string }[];
}

export interface ProductLineIntegration {
  upstreamProcess?: string;
  currentProcess?: string;
  downstreamProcess?: string;
  integrationSummary?: string;
  relatedProducts?: { slug: string; code: string; name: string; stage: string; imageUrl?: string; imageAlt?: string }[];
}

export interface ProductItem {
  slug: string;
  code: string;
  categoryName?: string;
  categorySlug?: string;
  categoryOrder?: number;
  featuredInMenu?: boolean;
  menuOrder?: number;
  svgKey: "bagging" | "ringcap" | "packaging";
  stage: string;
  modelLabel: string;
  name: string;
  summary: string;
  application: string;
  input: string;
  output: string;
  keyFunctions: string[];
  detailedFeatures?: ProductFeatureItem[];
  capacity: string;
  power: string;
  dimensions: string;
  specs?: TechnicalSpecItem[];
  configurations?: ProductConfigurationItem[];
  machineInAction?: ProductMachineInAction;
  lineIntegration?: ProductLineIntegration;
  supportHighlights?: string[];
  imageUrl?: string;
  imageAlt?: string;
  gallery?: { url: string; alt: string }[];
  relatedSolutions?: { slug: string; name: string }[];
  resources?: ResourceFileItem[];
  seoTitle: string;
  seoDesc: string;
  ogImageUrl?: string;
  noindex?: boolean;
  updatedAt?: string;
}

export type ProjectCategoryKey = "turnkey" | "production-line" | "equipment";

export interface ProjectCaseItem {
  slug: string;
  projectType?: ProjectCategoryKey;
  title: string;
  country: string;
  capacityScale: string;
  year: string;
  summary: string;
  highlights: string[];
  imageUrl?: string;
  imageAlt?: string;
  productsUsed?: { slug: string; name: string }[];
  solutions?: { slug: string; name: string }[];
  isPlaceholder?: boolean;
  seoTitle: string;
  seoDesc: string;
  ogImageUrl?: string;
  noindex?: boolean;
  updatedAt?: string;
}

export interface RecommendedProductCard {
  slug: string;
  code: string;
  name: string;
  stage: string;
  svgKey: "bagging" | "ringcap" | "packaging";
  imageUrl?: string;
  imageAlt?: string;
}

export interface SolutionStageBlock {
  stage: string;
  desc?: string;
  items: RecommendedProductCard[];
}

export interface SolutionItem {
  slug: string;
  svgKey: "shiitake" | "oyster" | "wood-ear" | "enoki" | "white-button" | "tremella" | "other";
  name: string;
  latin: string;
  summary: string;
  method: string;
  steps: string[];
  imageUrl?: string;
  imageAlt?: string;
  equipmentStages?: SolutionStageBlock[];
  recommendedProducts?: RecommendedProductCard[];
  seoTitle: string;
  seoDesc: string;
  ogImageUrl?: string;
  noindex?: boolean;
  updatedAt?: string;
  isWide?: boolean;
}

export interface SystemItem {
  key: string;
  num: string;
  title: string;
  desc: string;
  steps: string[];
  note: string;
}

export interface AuthorProfileItem {
  fullName: string;
  role?: string;
  bio?: string;
  avatarUrl?: string;
  avatarAlt?: string;
  expertise?: string[];
}

export interface ArticleCtaConfig {
  enabled: boolean;
  heading?: string;
  description?: string;
  buttonText?: string;
  destination?: string;
  prefillProduct?: string;
  prefillType?: string;
}

export interface ArticleItem {
  slug: string;
  category: string;
  categorySlug?: string;
  categoryOrder?: number;
  title: string;
  summary: string;
  badge: string;
  featured?: boolean;
  readingTimeMinutes?: number;
  executiveSummary?: string;
  keyTakeaways?: string[];
  outline: string[];
  bodyBlocks?: any[];
  bodyParagraphs?: string[];
  faqs?: { question: string; answer: string }[];
  references?: { title: string; publisher?: string; url?: string }[];
  author?: AuthorProfileItem;
  technicalReviewer?: AuthorProfileItem;
  relatedArticles?: { slug: string; title: string; category?: string; imageUrl?: string; readingTimeMinutes?: number }[];
  relatedProducts?: { slug: string; name: string; code?: string; stage?: string; imageUrl?: string }[];
  relatedSolutions?: { slug: string; name: string; latin?: string; imageUrl?: string }[];
  cta?: ArticleCtaConfig;
  imageUrl?: string;
  imageAlt?: string;
  translationGroupId?: string;
  publishedAt?: string;
  updatedAt?: string;
  alternates?: Partial<Record<string, string>>;
  ogImageUrl?: string;
  canonicalUrl?: string;
  noindex?: boolean;
  seoTitle: string;
  seoDesc: string;
}

export type FaqCategoryKey = "planning" | "equipment" | "delivery" | "support";

export interface FaqItem {
  q: string;
  a: string;
  category?: FaqCategoryKey;
}

export interface LocaleBundle {
  meta: {
    homeTitle: string;
    homeDesc: string;
    productsTitle: string;
    productsDesc: string;
    solutionsTitle: string;
    solutionsDesc: string;
    turnkeyTitle: string;
    turnkeyDesc: string;
    projectsTitle: string;
    projectsDesc: string;
    aboutTitle: string;
    aboutDesc: string;
    resourcesTitle: string;
    resourcesDesc: string;
    contactTitle: string;
    contactDesc: string;
    privacyTitle: string;
    cookieTitle: string;
    termsTitle: string;
  };
  nav: {
    skip: string;
    home: string;
    products: string;
    solutions: string;
    turnkey: string;
    about: string;
    resources: string;
    contact: string;
    getQuote: string;
    exploreEquipment: string;
    emailLabel: string;
    whatsappLabel: string;
    addressLabel: string;
    hoursLabel: string;
  };
  hero: {
    eyebrow: string;
    h1Part1: string;
    h1Part2: string;
    sub: string;
    intro: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scopes: { dt: string; dd: string }[];
    bpTitle: string;
    bpPhotoTitle: string;
    bpPhotoDesc: string;
    bpFig: string;
    bpChip: string;
    strip: { num: string; title: string; desc: string }[];
  };
  paths: {
    tag: string;
    h2: string;
    lead: string;
    a: {
      num: string;
      title: string;
      forText: string;
      audienceLabel: string;
      audienceText: string;
      scopeLabel: string;
      items: string[];
      noteLabel: string;
      noteText: string;
      cta: string;
    };
    b: {
      num: string;
      title: string;
      forText: string;
      audienceLabel: string;
      audienceText: string;
      scopeLabel: string;
      items: string[];
      noteLabel: string;
      noteText: string;
      cta: string;
    };
  };
  productsUi: {
    tag: string;
    h2: string;
    lead: string;
    photoPlaceholder: string;
    application: string;
    input: string;
    output: string;
    keyFunctions: string;
    capacity: string;
    power: string;
    dimensions: string;
    viewDetails: string;
    requestQuote: string;
    note: string;
    specHeading: string;
    backToProducts: string;
    discussMachine: string;
  };
  solutionsUi: {
    tag: string;
    h2: string;
    lead: string;
    explore: string;
    note: string;
    methodLabel: string;
    flowHeading: string;
    backToSolutions: string;
    discussVariety: string;
  };
  systemsUi: {
    tag: string;
    h2: string;
    lead: string;
    items: SystemItem[];
  };
  whyUi: {
    tag: string;
    h2: string;
    lead: string;
    placeholderStrong: string;
    placeholderText: string;
    rows: { num: string; title: string; desc: string }[];
  };
  appsUi: {
    tag: string;
    h2: string;
    lead: string;
    items: { num: string; title: string; desc: string; kind: string }[];
    notePrefix: string;
    noteLink: string;
  };
  processUi: {
    tag: string;
    h2: string;
    lead: string;
    steps: { title: string; desc: string }[];
    scopeATitle: string;
    scopeAItems: string[];
    scopeANote: string;
    scopeBTitle: string;
    scopeBItems: string[];
    scopeBNote: string;
  };
  resourcesUi: {
    tag: string;
    h2: string;
    lead: string;
    viewOutline: string;
    outlineHeading: string;
    backToResources: string;
  };
  faqUi: {
    tag: string;
    h2: string;
    lead: string;
    cta: string;
  };
  finalCta: {
    h2: string;
    p: string;
    btn: string;
  };
  contactUi: {
    tag: string;
    h1: string;
    lead: string;
    pathATag: string;
    pathATitle: string;
    pathADesc: string;
    pathAGo: string;
    pathBTag: string;
    pathBTitle: string;
    pathBDesc: string;
    pathBGo: string;
    cardTitle: string;
    protoNoteStrong: string;
    protoNoteText: string;
    helpfulNote: string;
    fields: {
      name: string;
      company: string;
      country: string;
      email: string;
      phone: string;
      variety: string;
      type: string;
      typeOpt0: string;
      typeOpt1: string;
      typeOpt2: string;
      stage: string;
      stageOpts: string[];
      capacity: string;
      capacityHint: string;
      equipment: string;
      equipmentHint: string;
      message: string;
      consentPrefix: string;
      submit: string;
      submitNote: string;
      copyBtn: string;
      downloadBtn: string;
    };
  };
  footer: {
    quickLinks: string;
    products: string;
    solutionsContact: string;
    projectsLink: string;
    privacy: string;
    cookie: string;
    terms: string;
    rights: string;
  };
  legal: {
    privacyBody: string[];
    cookieBody: string[];
    termsBody: string[];
  };
  settings: SiteSettingsData;
  products: ProductItem[];
  solutions: SolutionItem[];
  articles: ArticleItem[];
  faqs: FaqItem[];
}
