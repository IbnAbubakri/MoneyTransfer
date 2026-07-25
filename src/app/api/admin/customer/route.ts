import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function PUT(request: NextRequest) {
  try {
    const { customerId, isActive } = await request.json();

    if (!customerId || typeof customerId !== "string") {
      return NextResponse.json({ error: "customerId is required" }, { status: 400 });
    }
    if (typeof isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
    }

    // Verify the target is a customer, not another admin
    const { data: target } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", customerId)
      .single();

    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (target.role === "admin") {
      return NextResponse.json({ error: "Cannot modify admin accounts" }, { status: 403 });
    }

    const { error } = await supabase
      .from("profiles")
      .update({ is_active: isActive })
      .eq("id", customerId);

    if (error) {
      return NextResponse.json({ error: "Failed to update customer" }, { status: 500 });
    }

    return NextResponse.json({ success: true, isActive });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
