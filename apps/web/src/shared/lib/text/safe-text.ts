// Windows (\r\n) and old Mac (\r) line breaks
const CARRIAGE_RETURN_PATTERN = /\r\n?/gu;

/**
 * Control characters that break string processing, logging and transfer:
 * U+0000–U+0008, U+000B–U+001F, U+007F
 * - Written as `\p{Cc}` (C0, DEL and C1) minus tab, line feed and C1
 *   (control characters in a regex fail the no-control-regex lint rule)
 */
const CONTROL_CHARACTER_PATTERN = /[^\P{Cc}\t\n\u0080-\u009F]/gu;

/**
 * Bidirectional embeddings and overrides U+202A–U+202E: they reorder shown
 * text (isolates U+2066–U+2069 stay, right-to-left text needs them)
 */
const BIDI_OVERRIDE_PATTERN = /[\u202A-\u202E]/gu;

/**
 * Invisible characters that make equal-looking strings differ in comparison
 * and search: zero-width space, word joiner, BOM
 * - Zero-width joiner and non-joiner stay: emoji and some scripts need them
 */
const INVISIBLE_CHARACTER_PATTERN = /[\u200B\u2060\uFEFF]/gu;

/**
 * Clean plain text typed by the user, keep everything else.
 * - Line breaks become `\n`, tab and line feed stay.
 * - Markup and code stay as plain text (escaping them here would show `&lt;`).
 * - No HTML/scripts processing is required (`dangerouslySetInnerHTML`, DOMPurify):
 *   - data is rendered as plain text, React escapes it by default.
 *   - CSP+nonce forces the browser to ignore inline scripts without a valid nonce.
 * @param text - text typed by the user (NFC is done by the schema)
 */
export function toSafeText(text: string) {
  return text
    .replace(CARRIAGE_RETURN_PATTERN, "\n")
    .replace(CONTROL_CHARACTER_PATTERN, "")
    .replace(BIDI_OVERRIDE_PATTERN, "")
    .replace(INVISIBLE_CHARACTER_PATTERN, "");
}
