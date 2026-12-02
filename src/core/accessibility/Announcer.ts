/**
 * Announces dynamic status messages to screen readers via aria-live.
 * @param message The announcement text.
 * @param politeness ARIA live politeness level ('polite' | 'assertive').
 */
export function announceToScreenReader(message: string, politeness: 'polite' | 'assertive' = 'polite') {
  const el = document.getElementById('aria-live-announcer');
  if (el) {
    el.setAttribute('aria-live', politeness);
    el.textContent = '';
    setTimeout(() => {
      el.textContent = message;
    }, 50);
  }
}
