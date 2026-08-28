import en from "./en";
import hi from "./hi";
import od from "./od";
import te from "./te";
import bn from "./bn";
import ta from "./ta";

export const translations = {
  en,
  hi,
  od,
  te,
  bn,
  ta,
};

export type Language = keyof typeof translations;

export function getTranslations(language: Language) {
  return translations[language] || translations.en;
}
