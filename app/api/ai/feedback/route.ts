import { NextResponse } from "next/server";
import { requireManager } from "@/features/auth/data";
import { buildFeedbackPrompt, extractGeminiText, feedbackRequestSchema } from "@/features/ai/feedback";

export async function POST(request: Request) {
  try {
    await requireManager();
    const parsed = feedbackRequestSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid feedback details." }, { status: 400 });
    const key = process.env.GEMINI_API_KEY; if (!key) return NextResponse.json({ error: "AI drafting is not configured yet." }, { status: 503 });
    const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: buildFeedbackPrompt(parsed.data) }] }], generationConfig: { temperature: 0.35, maxOutputTokens: 220 } }) });
    if (!response.ok) return NextResponse.json({ error: "AI drafting is temporarily unavailable. You can still write feedback manually." }, { status: 502 });
    return NextResponse.json({ draft: extractGeminiText(await response.json()) });
  } catch { return NextResponse.json({ error: "You are not allowed to use the feedback assistant." }, { status: 403 }); }
}
