function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

export function parseCaption(text: string): string {
  let html = escapeHtml(text)
  html = html.replace(
    /\*\*(.+?)\*\*/g,
    '<strong class="text-foreground">$1</strong>',
  )
  html = html.replace(
    /==(.+?)==/g,
    '<mark class="bg-yellow-300 px-0.5">$1</mark>',
  )
  html = html.replace(/\n/g, "<br>")
  return html
}
