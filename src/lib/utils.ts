import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function extractReceiptPath(url: string | null): string | null {
  if (!url) return null

  // Already a relative path (no leading slash or query string)
  if (!url.startsWith("/") && !url.includes("?")) return url

  // Full API URL: /api/receipt?path=...
  if (url.startsWith("/api/receipt")) {
    try {
      const u = new URL(url, "http://localhost")
      return u.searchParams.get("path")
    } catch {
      return null
    }
  }

  // Storage path with bucket prefix: payment-receipts/some/path
  const bucketMarker = "payment-receipts/"
  const idx = url.indexOf(bucketMarker)
  if (idx !== -1) return url.substring(idx + bucketMarker.length)

  // Raw path (e.g. userId/TXN-xxx/receipt-xxx.jpg)
  return url
}