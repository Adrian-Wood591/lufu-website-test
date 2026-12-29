import { localizedString, localizedText } from "./localized";
import { mediaImage, seoFields, technicalSpec, navItem, socialLink, editorialControl } from "./objects";
import { cultivationSystem } from "./cultivationSystem";
import { processStage } from "./processStage";
import { equipmentDemo } from "./equipmentDemo";
import { productCategory, product } from "./product";
import { mushroomVariety, solution, turnkeySolution } from "./solution";
import { projectCase, articleCategory, article, faq, resourceItem } from "./contentTypes";
import { authorProfile } from "./authorProfile";
import {
  homePage,
  productsPage,
  solutionsPage,
  turnkeyPage,
  projectsPage,
  aboutPage,
  resourcesPage,
  contactPage,
  legalPage,
} from "./pages";
import { siteSettings } from "./siteSettings";

export const SINGLETON_TYPES = new Set([
  "siteSettings",
  "homePage",
  "productsPage",
  "solutionsPage",
  "turnkeyPage",
  "projectsPage",
  "aboutPage",
  "resourcesPage",
  "contactPage",
]);

export const schemaTypes = [
  // Reusable objects (7)
  localizedString,
  localizedText,
  mediaImage,
  seoFields,
  technicalSpec,
  navItem,
  socialLink,
  editorialControl,

  // Products & Demos (3)
  productCategory,
  product,
  equipmentDemo,

  // Cultivation Systems, Process Stages & Solutions (5)
  cultivationSystem,
  processStage,
  mushroomVariety,
  solution,
  turnkeySolution,

  // Projects & Cases (1)
  projectCase,

  // Knowledge Center (4)
  articleCategory,
  authorProfile,
  article,
  faq,

  // Downloads / Resources (1)
  resourceItem,

  // Website Pages - Singletons (9)
  homePage,
  productsPage,
  solutionsPage,
  turnkeyPage,
  projectsPage,
  aboutPage,
  resourcesPage,
  contactPage,
  legalPage,

  // Global Settings - Singleton (1)
  siteSettings,
];
