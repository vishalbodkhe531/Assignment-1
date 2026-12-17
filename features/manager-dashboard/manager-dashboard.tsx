"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { History, Save, Search, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createReview } from "@/features/reviews/actions";
import type { Review } from "@/features/reviews/data";

type Employee = {
  id: string;
  full_name: string;
  email: string;
};

type ScoreKey = "outputQuality" | "attendance" | "teamwork";

const scoreLabels: Array<[ScoreKey, string]> = [
  ["outputQuality", "Output quality"],
  ["attendance", "Attendance"],
  ["teamwork", "Teamwork"],
];

const monthFormatter = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

export function ManagerDashboard({ team, reviews, initialReviewMonth }: { team: Employee[]; reviews: Review[]; initialReviewMonth: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(team[0]?.id ?? "");
  const [reviewMonth, setReviewMonth] = useState(initialReviewMonth);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [isDrafting, setIsDrafting] = useState(false);

  const selected = team.find((employee) => employee.id === selectedId);
  const filtered = useMemo(
    () => team.filter((employee) => employee.full_name.toLowerCase().includes(query.toLowerCase())),
    [team, query],
  );
  const selectedReviews = useMemo(
    () => reviews.filter((review) => review.employee_id === selectedId),
    [reviews, selectedId],
  );

  function selectEmployee(id: string) {
    setSelectedId(id);
    setComment("");
    setMessage(null);
  }

  function submit(formData: FormData) {
    setMessage(null);
    startSaving(async () => {
      const result = await createReview(Object.fromEntries(formData));
      if (result.ok) {
        setComment("");
        formRef.current?.reset();
        setMessage({ tone: "success", text: "Review saved and available to the employee." });
        return;
      }

      setMessage({ tone: "error", text: result.error ?? "Could not save the review." });
    });
  }

  async function draftWithGemini() {
    const form = formRef.current;
    if (!form) return;

    const formData = new FormData(form);
    const scores = Object.fromEntries(scoreLabels.map(([key]) => [key, Number(formData.get(key))]));
    if (Object.values(scores).some((score) => !Number.isInteger(score) || score < 1 || score > 5)) {
      setMessage({ tone: "error", text: "Choose all three scores before asking Gemini for a draft." });
      return;
    }

    setIsDrafting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/ai/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...scores, notes: comment }),
      });
      const payload: unknown = await response.json();

      if (!response.ok || !isFeedbackPayload(payload)) {
        setMessage({ tone: "error", text: getErrorMessage(payload) });
        return;
      }

      setComment(payload.draft);
      setMessage({ tone: "success", text: "Gemini created a draft. Review and edit it before saving." });
    } catch {
      setMessage({ tone: "error", text: "AI drafting is temporarily unavailable. You can still write feedback manually." });
    } finally {
      setIsDrafting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Card className="p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <Users className="size-4 text-indigo-600" aria-hidden="true" />
          Team members <span className="ml-auto text-slate-400">{team.length}</span>
        </div>
        <label className="relative block">
          <span className="sr-only">Find a teammate</span>
          <Search className="absolute left-3 top-3 size-4 text-slate-400" aria-hidden="true" />
          <input className="w-full rounded-xl border px-9 py-2 text-sm" placeholder="Find a teammate" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="mt-3 max-h-[31rem] space-y-1 overflow-auto">
          {filtered.map((employee) => <button className={`w-full rounded-xl px-3 py-2.5 text-left text-sm ${employee.id === selectedId ? "bg-indigo-50 text-indigo-900" : "hover:bg-slate-50"}`} onClick={() => selectEmployee(employee.id)} key={employee.id} type="button" aria-pressed={employee.id === selectedId}><span className="block font-semibold">{employee.full_name}</span><span className="text-xs text-slate-500">{employee.email}</span></button>)}
        </div>
      </Card>

      <div className="space-y-6">
        <Card className="p-6 sm:p-8">
          {selected ? <form action={submit} ref={formRef} key={selected.id}>
            <input name="employeeId" type="hidden" value={selected.id} />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-indigo-700">Monthly check-in</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight">Review {selected.full_name}</h1>
              </div>
              <label className="text-sm font-semibold">Month<input className="ml-2 rounded-lg border px-2 py-1 text-sm" name="reviewMonth" type="month" value={reviewMonth} onChange={(event) => setReviewMonth(event.target.value)} required /></label>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {scoreLabels.map(([key, label]) => <fieldset key={key} className="rounded-2xl bg-slate-50 p-4"><legend className="text-sm font-semibold text-slate-700">{label}</legend><div className="mt-3 flex gap-1">{[1, 2, 3, 4, 5].map((score) => <label key={score} className="cursor-pointer"><input className="peer sr-only" name={key} type="radio" value={score} required /><span className="grid size-9 place-items-center rounded-lg border bg-white text-sm font-semibold peer-checked:border-indigo-600 peer-checked:bg-indigo-600 peer-checked:text-white">{score}</span></label>)}</div></fieldset>)}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <label className="block text-sm font-semibold text-slate-700" htmlFor="manager-feedback">Manager feedback</label>
              <Button type="button" tone="secondary" onClick={draftWithGemini} disabled={isDrafting || isSaving}><Sparkles className="mr-2 size-4" />{isDrafting ? "Drafting…" : "Draft with Gemini"}</Button>
            </div>
            <textarea className="mt-2 min-h-36 w-full rounded-xl border p-3 font-normal leading-6" id="manager-feedback" name="comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Recognize the contribution, then add one practical focus for the month ahead." required />
            <p className="mt-2 text-xs text-slate-500">Gemini suggestions are editable and are never saved until you choose Save monthly review.</p>

            {message && <p className={`mt-4 rounded-xl px-3 py-2 text-sm font-medium ${message.tone === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`} role="status">{message.text}</p>}
            <Button className="mt-6" type="submit" disabled={isSaving || isDrafting}><Save className="mr-2 size-4" />{isSaving ? "Saving…" : "Save monthly review"}</Button>
          </form> : <p>No direct reports have been seeded yet.</p>}
        </Card>

        {selected && <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><History className="size-5" aria-hidden="true" /></span><div><h2 className="text-xl font-semibold">Review history</h2><p className="text-sm text-slate-500">{selectedReviews.length ? `Previous monthly feedback for ${selected.full_name}.` : "No reviews saved for this teammate yet."}</p></div></div>
          {selectedReviews.length > 0 && <ol className="mt-6 space-y-4">{selectedReviews.map((review) => <li className="border-l-2 border-indigo-200 pl-4" key={review.id}><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{monthFormatter.format(new Date(`${review.review_month}T00:00:00Z`))}</p><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{Math.round(((review.output_quality + review.attendance + review.teamwork) / 3) * 10) / 10}/5</span></div><p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p></li>)}</ol>}
        </Card>}
      </div>
    </div>
  );
}

function isFeedbackPayload(value: unknown): value is { draft: string } {
  return typeof value === "object" && value !== null && "draft" in value && typeof value.draft === "string" && value.draft.trim().length > 0;
}

function getErrorMessage(value: unknown) {
  if (typeof value === "object" && value !== null && "error" in value && typeof value.error === "string") return value.error;
  return "AI drafting is temporarily unavailable. You can still write feedback manually.";
}
