/** Names Shiki's focusable `<pre>`, which is a scroll region. */
export function labelCode(html: string, label: string) {
  const escaped = label.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return html.replace('<pre ', `<pre role="region" aria-label="${escaped}" `);
}
