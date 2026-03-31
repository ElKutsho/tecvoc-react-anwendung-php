import { useAuth } from '../hooks/useAuth';
import translations, { type TranslationKey } from './translations';

export function useTranslation() {
  const { language } = useAuth();
  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] ?? translations.de[key] ?? key;
  };
  return { t, language };
}
