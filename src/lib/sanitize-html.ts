/**
 * Lightweight HTML sanitizer for rich-text content rendered via dangerouslySetInnerHTML.
 * Strips active script/embed elements, inline event handlers, and unsafe URI schemes.
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';

  return html
    // Remove dangerous tags and their contents
    .replace(/<(script|iframe|object|embed|applet|base|meta|link|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|applet|base|meta|link|style)[^>]*\/?>/gi, '')
    // Remove inline event handlers (onclick=, onerror=, onload=, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript:, vbscript:, and data:text/html URIs in href/src/action/formaction
    .replace(
      /(href|src|action|formaction|xlink:href)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html):[\s\S]*?\2/gi,
      '$1=$2#$2'
    )
    .replace(
      /(href|src|action|formaction|xlink:href)\s*=\s*(?:javascript|vbscript):[^\s>]*/gi,
      '$1="#"'
    );
}
