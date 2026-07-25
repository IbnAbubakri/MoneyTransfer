import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(request: NextRequest) {
  try {
    const { category, question, answer } = await request.json();

    if (!category || !question || !answer) {
      return NextResponse.json({ error: "category, question, and answer are required" }, { status: 400 });
    }
    if (typeof category !== "string" || typeof question !== "string" || typeof answer !== "string") {
      return NextResponse.json({ error: "All fields must be strings" }, { status: 400 });
    }
    if (category.length > 100 || question.length > 500 || answer.length > 5000) {
      return NextResponse.json({ error: "Field length exceeded" }, { status: 400 });
    }

    const { error } = await supabase.from("ai_knowledge_base").insert({
      category: category.trim(),
      question: question.trim(),
      answer: answer.trim(),
      is_active: true,
    });

    if (error) {
      return NextResponse.json({ error: "Failed to create entry" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, category, question, answer, is_active } = await request.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (typeof category === "string") updateData.category = category.trim();
    if (typeof question === "string") updateData.question = question.trim();
    if (typeof answer === "string") updateData.answer = answer.trim();
    if (typeof is_active === "boolean") updateData.is_active = is_active;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const { error } = await supabase
      .from("ai_knowledge_base")
      .update(updateData)
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to update entry" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const { error } = await supabase
      .from("ai_knowledge_base")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
