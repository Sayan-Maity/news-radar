/**
 * Sets a cookie with security attributes.
 * @param name Cookie name.
 * @param value Cookie value.
 * @param days Expiration in days (defaults to 1 day).
 */
export function setCookie(name: string, value: string, days = 1): void {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict${secure}`;
}

/**
 * Retrieves a cookie value by name.
 * @param name Cookie name.
 * @returns Cookie value or null if not found.
 */
export function getCookie(name: string): string | null {
  const matches = document.cookie.match(new RegExp(`(?:^|; )${encodeURIComponent(name)}=([^;]*)`));
  return matches ? decodeURIComponent(matches[1]) : null;
}

/**
 * Deletes a cookie by name.
 * @param name Cookie name.
 */
export function deleteCookie(name: string): void {
  document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Strict`;
}
