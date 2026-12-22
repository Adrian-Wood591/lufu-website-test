import { localizedString, localizedText } from "./localized";
import { siteSettings } from "./siteSettings";
import { product } from "./product";
import { solution } from "./solution";
import { projectCase, article, faq } from "./contentTypes";

export const schemaTypes = [
  localizedString,
  localizedText,
  siteSettings,
  product,
  solution,
  projectCase,
  article,
  faq,
];
