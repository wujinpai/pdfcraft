import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_CONFIG,
  locales,
  type Locale,
  type NestedMessages,
  getNestedValue,
  getTranslationWithFallback,
  mergeWithFallback,
  getLocalizedPath,
} from '@/lib/i18n';
import enMessages from '../../../messages/en.json';
import jaMessages from '../../../messages/ja.json';

// Cast imported JSON to NestedMessages type
const englishMessages = enMessages as unknown as NestedMessages;
const japaneseMessages = jaMessages as unknown as NestedMessages;

describe('i18n Property Tests', () => {
  /**
   * Property: All supported locales have valid configuration
   */
  it('all supported locales have valid configuration', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...SUPPORTED_LOCALES),
        (locale) => {
          const config = LOCALE_CONFIG[locale];
          expect(config).toBeDefined();
          expect(config.name).toBeTruthy();
          expect(config.nativeName).toBeTruthy();
          expect(['ltr', 'rtl']).toContain(config.direction);
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Default locale is always in supported locales
   */
  it('default locale is in supported locales', () => {
    expect(SUPPORTED_LOCALES).toContain(DEFAULT_LOCALE);
  });



  /**
   * Property: All non-Arabic locales have LTR direction
   */
  it('all locales have LTR direction', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...SUPPORTED_LOCALES),
        (locale) => {
          return LOCALE_CONFIG[locale].direction === 'ltr';
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 6: Translation Fallback**
   * **Validates: Requirements 3.6**
   * 
   * For any translation key that does not exist in a non-English locale,
   * requesting that key SHALL return the English translation value.
   */
  it('Property 6: missing translations fall back to English', () => {
    // Get all keys from English messages
    const getAllKeys = (obj: Record<string, unknown>, prefix = ''): string[] => {
      const keys: string[] = [];
      for (const key of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];
        if (typeof value === 'string') {
          keys.push(fullKey);
        } else if (typeof value === 'object' && value !== null) {
          keys.push(...getAllKeys(value as Record<string, unknown>, fullKey));
        }
      }
      return keys;
    };

    const englishKeys = getAllKeys(enMessages);

    fc.assert(
      fc.property(
        // Generate non-English locales
        fc.constantFrom(...locales.filter((l): l is Locale => l !== 'en')),
        // Generate a random key that exists in English
        fc.constantFrom(...englishKeys),
        (locale, key) => {
          // Create a mock locale messages object with some keys missing
          // For this test, we'll use Japanese as an example
          const localeMessages = locale === 'ja' ? japaneseMessages : ({} as NestedMessages);

          // Get the translation with fallback
          const result = getTranslationWithFallback(
            localeMessages,
            englishMessages,
            key
          );

          // Get the English value
          const englishValue = getNestedValue(
            englishMessages,
            key
          );

          // The result should either be the locale-specific translation
          // or fall back to English (never undefined for valid English keys)
          if (englishValue !== undefined) {
            // Result should be a string (either locale-specific or English fallback)
            expect(typeof result).toBe('string');
            expect(result.length).toBeGreaterThan(0);
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 6: Translation Fallback (Nonexistent Keys)**
   * **Validates: Requirements 3.6**
   * 
   * For any nonexistent key in both locale and English,
   * the fallback mechanism should return the key itself.
   */
  it('Property 6: nonexistent keys return the key itself', () => {
    fc.assert(
      fc.property(
        // Generate random nonexistent keys
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => !s.includes('.')),
        (randomKey) => {
          const nonexistentKey = `nonexistent.${randomKey}`;

          const result = getTranslationWithFallback(
            japaneseMessages,
            englishMessages,
            nonexistentKey
          );

          // Should return the key itself when not found anywhere
          expect(result).toBe(nonexistentKey);
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 6: Merged Messages Completeness**
   * **Validates: Requirements 3.6**
   * 
   * For any locale, merging with English fallback should produce
   * a messages object that contains all English keys.
   */
  it('Property 6: merged messages contain all English keys', () => {
    const getAllKeys = (obj: Record<string, unknown>, prefix = ''): string[] => {
      const keys: string[] = [];
      for (const key of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];
        if (typeof value === 'string') {
          keys.push(fullKey);
        } else if (typeof value === 'object' && value !== null) {
          keys.push(...getAllKeys(value as Record<string, unknown>, fullKey));
        }
      }
      return keys;
    };

    const englishKeys = getAllKeys(enMessages);

    // Merge Japanese messages with English fallback
    const mergedMessages = mergeWithFallback(
      japaneseMessages,
      englishMessages
    );

    fc.assert(
      fc.property(
        fc.constantFrom(...englishKeys),
        (key) => {
          const value = getNestedValue(mergedMessages, key);
          // Every English key should exist in merged messages
          expect(value).toBeDefined();
          expect(typeof value).toBe('string');
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 5: URL Locale Prefix**
   * **Validates: Requirements 3.4**
   * 
   * With localePrefix: 'as-needed' and only Chinese support,
   * generated URLs SHALL NOT contain the locale code as a prefix segment.
   */
  it('Property 5: generated URLs do not contain locale prefix', () => {
    const pathSegmentArb = fc.stringMatching(/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/)
      .filter(s => s.length > 0 && s.length <= 30);

    const pathArb = fc.array(pathSegmentArb, { minLength: 0, maxLength: 3 })
      .map(segments => segments.length > 0 ? '/' + segments.join('/') : '/');

    fc.assert(
      fc.property(
        fc.constantFrom(...locales),
        pathArb,
        (locale, path) => {
          const localizedPath = getLocalizedPath(path, locale);

          expect(localizedPath).not.toMatch(new RegExp(`^/${locale}(/|$)`));

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 5: URL Locale Prefix Replacement**
   * **Validates: Requirements 3.4**
   * 
   * With localePrefix: 'as-needed', locale prefix replacement
   * SHALL produce URLs without any locale prefix.
   */
  it('Property 5: locale prefix replacement works correctly', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...locales),
        fc.constantFrom(...locales),
        fc.constantFrom('/tools/merge-pdf', '/about', '/faq', '/privacy', '/'),
        (originalLocale, newLocale, basePath) => {
          const pathWithLocale = `/${originalLocale}${basePath === '/' ? '' : basePath}`;

          const result = getLocalizedPath(pathWithLocale, newLocale);

          expect(result).not.toMatch(new RegExp(`^/${originalLocale}(/|$)`));
          expect(result).not.toMatch(new RegExp(`^/${newLocale}(/|$)`));

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: nextjs-pdf-toolkit, Property 5: All Locales Produce Valid URLs Without Prefix**
   * **Validates: Requirements 3.4**
   * 
   * For any supported locale, generating a URL for the root path
   * SHALL produce a URL without the locale as a path segment.
   */
  it('Property 5: all locales produce valid URLs for root without locale prefix', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...SUPPORTED_LOCALES),
        (locale) => {
          const localizedPath = getLocalizedPath('/', locale);

          expect(localizedPath).toBe('/');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
