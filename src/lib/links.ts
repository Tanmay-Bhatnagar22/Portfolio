const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed !== value) {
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
  if (!trimmed || trimmed !== value) {
    return false;
  }
  if (trimmed.startsWith('#') && trimmed.length > 1) {
    return !/[\x00-\x1F\x7F\s]/.test(trimmed);
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\x00-\x1F\x7F]/.test(trimmed);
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
