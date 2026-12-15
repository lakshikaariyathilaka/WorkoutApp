import type { TranslationKey, Translations } from './en';

export type TranslateParams = Record<string, string | number>;
export type TranslateFn = (key: TranslationKey, params?: TranslateParams) => string;

// Build t() for one language's dictionary.
export function createTranslator(dictionary: Translations): TranslateFn {
  return (key, params) => {
    // Use the "_one" variant for a count of 1 when it exists.
    const singularKey = `${key}_one` as TranslationKey;
    const template =
      params?.count === 1 && singularKey in dictionary
        ? dictionary[singularKey]
        : dictionary[key];

    return params
      ? template.replace(/\{(\w+)\}/g, (match, name: string) =>
          name in params ? String(params[name]) : match
        )
      : template;
  };
}

// Translate a built-in movement type; custom types are returned unchanged.
export function createMovementTypeTranslator(dictionary: Translations) {
  return (name: string) => {
    const key = `movementTypes.${name}` as TranslationKey;

    return key in dictionary ? dictionary[key] : name;
  };
}
