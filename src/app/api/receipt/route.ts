import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "pdf"])

function validateFilePath(path: string): boolean {
  if (!path || path.includes("..") || path.includes("\0")) return false
  const ext = path.split(".").pop()?.toLowerCase()
  return !!ext && ALLOWED_EXTENSIONS.has(ext)
}

async function resolveUser(request: NextRequest): Promise<{ userId: string; isAdmin: boolean } | null> {
  const anonClient = createClient(supabaseUrl, anonKey)
  const authHeader = request.headers.get("authorization")

  let token: string | null = null
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7)
  }
  if (!token) {
    token = new URL(request.url).searchParams.get("token")
  }
  if (!token) {
    token = request.headers.get("x-receipt-token")
  }

  if (!token) return null

  const { data: { user } } = await anonClient.auth.getUser(token)
  if (!user) return null

  const { data: profile } = await anonClient
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  return { userId: user.id, isAdmin: profile?.role === "admin" }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const filePath = searchParams.get("path")

  if (!filePath || !validateFilePath(filePath)) {
    return NextResponse.json({ error: "Invalid or missing path parameter" }, { status: 400 })
  }

  const auth = await resolveUser(request)
  if (!auth) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  if (!auth.isAdmin) {
    const pathParts = filePath.split("/")
    const isUserIdPrefix = pathParts.length >= 2 && pathParts[0] === auth.userId

    if (!isUserIdPrefix) {
      const { data: txn } = await supabase
        .from("transactions")
        .select("customer_id")
        .eq("payment_receipt_url", filePath)
        .maybeSingle()

      const txn2 = txn ? null : await supabase
        .from("transactions")
        .select("customer_id")
        .eq("transfer_receipt_url", filePath)
        .maybeSingle()
        .then(r => r.data)

      const match = txn || txn2
      if (!match) {
        return NextResponse.json({ error: "File not found" }, { status: 404 })
      }
      if (match.customer_id !== auth.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
    }
  }

  const { data, error } = await supabase.storage
    .from("payment-receipts")
    .createSignedUrl(filePath, 3600)

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  return NextResponse.redirect(data.signedUrl)
}
