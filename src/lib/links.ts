const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INTERNAL_VALIDATION_ORIGIN = 'https://portfolio.invalid';
const RAW_CONTROL_CHAR_PATTERN = /[\x00-\x1F\x7F]/;
const ENCODED_CONTROL_CHAR_PATTERN = /%(?:0[0-9a-f]|1[0-9a-f]|7f)/i;

function hasControlChars(value: string): boolean {
  return RAW_CONTROL_CHAR_PATTERN.test(value) || ENCODED_CONTROL_CHAR_PATTERN.test(value);
}

export function isSafeHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed !== value || hasControlChars(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.length > 0 &&
      parsed.username === '' &&
      parsed.password === ''
    );
  } catch {
    return false;
  }
}

export function isSafeNavigationHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed !== value || hasControlChars(trimmed)) {
    return false;
  }
  if (trimmed.startsWith('#')) {
    if (trimmed.length <= 1 || /\s/.test(trimmed)) {
      return false;
    }
    try {
      const parsed = new URL(trimmed, INTERNAL_VALIDATION_ORIGIN);
      return parsed.origin === INTERNAL_VALIDATION_ORIGIN;
    } catch {
      return false;
    }
  }
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\') || /\s/.test(trimmed)) {
      return false;
    }
    try {
      const parsed = new URL(trimmed, INTERNAL_VALIDATION_ORIGIN);
      return parsed.origin === INTERNAL_VALIDATION_ORIGIN;
    } catch {
      return false;
    }
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.hostname.length > 0 && parsed.username === '' && parsed.password === '';
    }
    if (parsed.protocol === 'mailto:') {
      return EMAIL_PATTERN.test(parsed.pathname);
    }
    return false;
  } catch {
    return false;
  }
}

export function assertSafeHref(value: string, context: string): string {
  if (!isSafeNavigationHref(value)) {
    throw new Error(`Unsafe navigation href in ${context}: "${value}"`);
  }
  return value;
}
