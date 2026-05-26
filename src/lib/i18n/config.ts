export const locales = ['zh'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh';

export const localeConfig: Record<Locale, {
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  dateFormat: string;
}> = {
  zh: { name: '简体中文', nativeName: '简体中文', direction: 'ltr', dateFormat: 'YYYY-MM-DD' },
};

export function isRTL(locale: Locale): boolean {
  return localeConfig[locale].direction === 'rtl';
}

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

export function getLocaleFromPath(path: string): Locale | null {
  const segments = path.split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (firstSegment && isValidLocale(firstSegment)) {
    return firstSegment;
  }
  return null;
}

export function getLocalizedPath(path: string, locale: Locale): string {
  return path;
}
