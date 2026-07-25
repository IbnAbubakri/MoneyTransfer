import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function PUT(request: NextRequest) {
  try {
    const { rate } = await request.json();

    if (typeof rate !== "number" || rate <= 0 || rate > 10000) {
      return NextResponse.json({ error: "Invalid rate. Must be between 0 and 10,000." }, { status: 400 });
    }

    // Deactivate all existing active SAR/NGN rates
    await supabase
      .from("exchange_rates")
      .update({ is_active: false })
      .eq("is_active", true)
      .eq("from_currency", "SAR")
      .eq("to_currency", "NGN");

    // Insert new rate
    const { error } = await supabase.from("exchange_rates").insert({
      from_currency: "SAR",
      to_currency: "NGN",
      rate,
      is_active: true,
    });

    if (error) {
      return NextResponse.json({ error: "Failed to update rate" }, { status: 500 });
    }

    return NextResponse.json({ success: true, rate });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
