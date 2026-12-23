import { localizedString, localizedText } from "./localized";
import { mediaImage, seoFields, technicalSpec, navItem, socialLink } from "./objects";
import { productCategory, product } from "./product";
import { mushroomVariety, solution, turnkeySolution } from "./solution";
import { projectCase, articleCategory, article, faq, resourceItem } from "./contentTypes";
import { homePage, aboutPage, contactPage, legalPage } from "./pages";
import { siteSettings } from "./siteSettings";

export const SINGLETON_TYPES = new Set([
  "siteSettings",
  "homePage",
  "aboutPage",
  "contactPage",
]);

export const schemaTypes = [
  // Reusable objects (5)
  localizedString,
  localizedText,
  mediaImage,
  seoFields,
  technicalSpec,
  navItem,
  socialLink,

  // Products (2)
  productCategory,
  product,

  // Solutions (3)
  mushroomVariety,
  solution,
  turnkeySolution,

  // Projects & Cases (1)
  projectCase,

  // Knowledge Center (3)
  articleCategory,
  article,
  faq,

  // Resources (1)
  resourceItem,

  // Website Pages - Singletons (4)
  homePage,
  aboutPage,
  contactPage,
  legalPage,

  // Global Settings - Singleton (1)
  siteSettings,
];
