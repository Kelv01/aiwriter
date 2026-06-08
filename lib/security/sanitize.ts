export function sanitizeInputText(text: string): string {
  if (!text) return ""
  return text
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .trim()
}
