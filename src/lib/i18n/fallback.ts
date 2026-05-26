import { type Locale, defaultLocale } from './config';

export type NestedMessages = {
  [key: string]: string | NestedMessages;
};

const messagesCache: Partial<Record<Locale, NestedMessages>> = {};

export async function loadMessages(locale: Locale): Promise<NestedMessages> {
  if (messagesCache[locale]) {
    return messagesCache[locale]!;
  }

  try {
    const messages = await import(`../../../messages/${locale}.json`);
    messagesCache[locale] = messages.default;
    return messages.default;
  } catch {
    return {};
  }
}

export async function loadEnglishMessages(): Promise<NestedMessages> {
  return loadMessages(defaultLocale);
}

export function getNestedValue(
  obj: NestedMessages,
  path: string
): string | undefined {
  const keys = path.split('.');
  let current: NestedMessages | string | undefined = obj;

  for (const key of keys) {
    if (current === undefined || typeof current === 'string') {
      return undefined;
    }
    current = current[key];
  }

  return typeof current === 'string' ? current : undefined;
}

export function getTranslationWithFallback(
  messages: NestedMessages,
  _fallbackMessages: NestedMessages,
  key: string
): string {
  const translation = getNestedValue(messages, key);
  if (translation !== undefined) {
    return translation;
  }
  return key;
}

export function mergeWithFallback(
  messages: NestedMessages,
  _fallbackMessages: NestedMessages
): NestedMessages {
  return messages;
}

export function createTranslator(
  messages: NestedMessages,
  fallbackMessages: NestedMessages
): (key: string, params?: Record<string, string | number>) => string {
  return (key: string, params?: Record<string, string | number>): string => {
    let translation = getTranslationWithFallback(messages, fallbackMessages, key);

    if (params) {
      for (const [paramKey, paramValue] of Object.entries(params)) {
        translation = translation.replace(
          new RegExp(`\\{${paramKey}\\}`, 'g'),
          String(paramValue)
        );
      }
    }

    return translation;
  };
}

export function hasTranslation(
  messages: NestedMessages,
  key: string
): boolean {
  return getNestedValue(messages, key) !== undefined;
}

export function getMissingKeys(
  _messages: NestedMessages,
  _englishMessages: NestedMessages,
  _prefix: string = ''
): string[] {
  return [];
}
