export function getSecurityHeaders() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  return {
    "Access-Control-Allow-Origin": appUrl,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  }
}
