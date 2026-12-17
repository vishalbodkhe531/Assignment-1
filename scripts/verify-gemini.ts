import { loadProjectEnvironment } from "../prisma/load-environment";

loadProjectEnvironment();

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

if (!apiKey) throw new Error("GEMINI_API_KEY is missing from .env.");

const geminiApiKey = apiKey;

async function verifyGemini() {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": geminiApiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: "Reply with the single word: ready" }] }],
      generationConfig: { maxOutputTokens: 8, temperature: 0 },
    }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(`Gemini request failed for model ${model} (HTTP ${response.status}): ${payload?.error?.message ?? "Unknown API error"}`);
  }

  console.log(`Gemini verification passed for model ${model}.`);
}

verifyGemini().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
