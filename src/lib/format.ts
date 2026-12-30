/**
 * Public-facing data hygiene helpers for Phase 2 & Phase 3.
 * Preserves all underlying Sanity CMS fields while preventing incomplete,
 * staging, or internal-sequence strings from rendering on public pages.
 */

const PLACEHOLDER_RE =
  /to be confirmed|\btbc\b|cms\s*test|\bplaceholder\b|\[to be added\]|to be added|coming soon|full company introduction/i;

const INTERNAL_SEQ_CODE_RE = /^(?:EQ|EQUIPMENT)[-\s_]*0*\d+$/i;

/**
 * Returns true only if `value` is a non-empty, finalized public-ready string
 * (not an unconfirmed staging placeholder such as "To be confirmed" or "CMS Test").
 */
export function isPublicValue(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_RE.test(trimmed);
}

/**
 * Returns true if `value` is an internal sequence label like "EQ-01" or "EQUIPMENT 02"
 * that should not be shown as a public badge or model identifier.
 */
export function isInternalCode(value?: string | null): boolean {
  if (!value) return false;
  return INTERNAL_SEQ_CODE_RE.test(value.trim());
}

/**
 * Returns a cleaned model label only when it is verified and not an internal sequence code.
 */
export function getPublicModel(modelLabel?: string | null): string {
  if (!isPublicValue(modelLabel) || isInternalCode(modelLabel)) return "";
  return modelLabel!.trim();
}
