import { type Locale, localeConfig } from './config';

export function isRTLLocale(locale: Locale): boolean {
  return localeConfig[locale]?.direction === 'rtl';
}

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return localeConfig[locale]?.direction || 'ltr';
}

export function getRTLClasses(locale: Locale, options?: {
  baseClasses?: string;
  ltrClasses?: string;
  rtlClasses?: string;
}): string {
  const { baseClasses = '', ltrClasses = '', rtlClasses = '' } = options || {};
  const isRTL = isRTLLocale(locale);

  const classes = [baseClasses];

  if (isRTL && rtlClasses) {
    classes.push(rtlClasses);
  } else if (!isRTL && ltrClasses) {
    classes.push(ltrClasses);
  }

  return classes.filter(Boolean).join(' ');
}

export function flipPosition(
  position: 'left' | 'right',
  locale: Locale
): 'left' | 'right' {
  if (!isRTLLocale(locale)) {
    return position;
  }
  return position === 'left' ? 'right' : 'left';
}

export function getLogicalProperty(
  property: 'margin-left' | 'margin-right' | 'padding-left' | 'padding-right' | 'left' | 'right'
): string {
  const logicalMap: Record<string, string> = {
    'margin-left': 'margin-inline-start',
    'margin-right': 'margin-inline-end',
    'padding-left': 'padding-inline-start',
    'padding-right': 'padding-inline-end',
    'left': 'inset-inline-start',
    'right': 'inset-inline-end',
  };

  return logicalMap[property] || property;
}

export function getIconRotation(locale: Locale, shouldFlip: boolean = true): number {
  if (!shouldFlip || !isRTLLocale(locale)) {
    return 0;
  }
  return 180;
}
