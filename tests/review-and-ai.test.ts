import { describe, expect, it } from "vitest";
import { buildFeedbackPrompt, extractGeminiText, feedbackRequestSchema } from "../features/ai/feedback";
import { reviewSchema } from "../features/reviews/validation";

describe("review validation", () => {
  it("accepts a complete monthly review", () => expect(reviewSchema.safeParse({ employeeId: "550e8400-e29b-41d4-a716-446655440000", reviewMonth: "2026-12-01", outputQuality: 4, attendance: 5, teamwork: 4, comment: "Strong collaboration this month; keep documenting handoffs clearly." }).success).toBe(true));
  it("rejects scores outside the 1 to 5 range", () => expect(reviewSchema.safeParse({ employeeId: "550e8400-e29b-41d4-a716-446655440000", reviewMonth: "2026-12-01", outputQuality: 6, attendance: 5, teamwork: 4, comment: "Strong collaboration this month; keep documenting handoffs clearly." }).success).toBe(false));
});
describe("Gemini feedback helper", () => {
  it("builds an actionable bounded prompt", () => expect(buildFeedbackPrompt(feedbackRequestSchema.parse({ outputQuality: 4, attendance: 5, teamwork: 3, notes: "Helpful in standups" }))).toContain("practical next step"));
  it("extracts returned text", () => expect(extractGeminiText({ candidates: [{ content: { parts: [{ text: "Clear feedback." }] } }] })).toBe("Clear feedback."));
});
