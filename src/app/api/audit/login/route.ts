import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(request: NextRequest) {
  try {
    const { email, userAgent } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    // L2: Use system sentinel UUID instead of hardcoded zero
    // L3: success is always "attempt" — we never trust client-reported success/failure
    const { error } = await supabaseAdmin.from("audit_logs").insert({
      user_id: "00000000-0000-0000-0000-000000000001",
      action: "login_attempt",
      entity_type: "auth",
      entity_id: null,
      new_values: {
        email: email.toLowerCase().trim(),
        ip,
        user_agent: userAgent || "unknown",
        timestamp: new Date().toISOString(),
      },
    });

    if (error) {
      // Silently fail — audit logging should never break UX
    }

    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
