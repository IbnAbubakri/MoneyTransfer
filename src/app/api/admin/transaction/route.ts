import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isValidTransition } from "@/lib/status-config";
import { TransactionStatus } from "@/lib/types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const ALLOWED_UPDATE_FIELDS = new Set([
  "payment_receipt_url",
  "bank_name",
  "bank_account_number",
  "bank_account_name",
  "transfer_reference",
  "transfer_receipt_url",
  "notes",
]);

export async function PUT(request: NextRequest) {
  try {
    const { transactionId, status, additionalData } = await request.json();

    if (!transactionId || typeof transactionId !== "string") {
      return NextResponse.json({ error: "transactionId is required" }, { status: 400 });
    }
    if (!status || typeof status !== "string") {
      return NextResponse.json({ error: "status is required" }, { status: 400 });
    }

    // Validate status transition
    const { data: current } = await supabase
      .from("transactions")
      .select("status")
      .eq("id", transactionId)
      .single();

    if (!current) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    if (!isValidTransition(current.status, status as TransactionStatus)) {
      return NextResponse.json({ error: `Invalid transition: ${current.status} → ${status}` }, { status: 400 });
    }

    const updateData: Record<string, unknown> = { status };

    // Only allow whitelisted fields
    if (additionalData && typeof additionalData === "object") {
      for (const [key, value] of Object.entries(additionalData)) {
        if (ALLOWED_UPDATE_FIELDS.has(key)) {
          updateData[key] = value;
        }
      }
    }

    if (status === "payment_confirmed") {
      updateData.payment_verified_at = new Date().toISOString();
    }
    if (status === "completed") {
      updateData.transfer_completed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("transactions")
      .update(updateData)
      .eq("id", transactionId);

    if (error) {
      return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
    }

    return NextResponse.json({ success: true, status });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
