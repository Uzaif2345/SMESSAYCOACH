"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import RequireAuth from "@/components/RequireAuth";
import { Loader2, Send } from "lucide-react";

const LIMITS: Record<string, [number, number]> = {
  essay: [400, 2500],
  precis: [50, 400],
};

function countWords(text: string) {
  return text.trim().length ? text.trim().split(/\s+/).length : 0;
}

function SubmitContent() {
  const { promptId } = useParams<{ promptId: string }>();
  const router = useRouter();

  const [prompt, setPrompt] = useState<any>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getPrompt(promptId)
      .then(setPrompt)
      .catch((err) =>
        setLoadError(err instanceof ApiError ? err.message : "Couldn't load this prompt.")
      )
      .finally(() => setLoading(false));
  }, [promptId]);

  if (loading) {
    return <div className="mx-auto max-w-3xl px-6 py-16 text-ink-soft">Loading prompt…</div>;
  }

  if (loadError || !prompt) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-redpen bg-redpen-light/60 rounded-lg px-4 py-3 inline-block">
          {loadError ?? "Prompt not found."}
        </p>
      </div>
    );
  }

  const [min, max] = LIMITS[prompt.type] ?? [0, 100000];
  const wordCount = countWords(content);
  const tooShort = wordCount > 0 && wordCount < min;
  const tooLong = wordCount > max;
  const canSubmit = wordCount >= min && wordCount <= max && !submitting;

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createSubmission({
        prompt_id: promptId,
        type: prompt.type,
        content,
      });
      router.push(`/submissions/${res.submission.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong generating your feedback. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-mono text-xs tracking-widest uppercase text-redpen mb-2">
        {prompt.type === "essay" ? "Essay" : "Précis"} attempt
      </p>
      <h1 className="font-display text-2xl font-semibold mb-4">{prompt.title}</h1>
      <div className="bg-white border border-paper-line rounded-xl p-5 mb-8 text-ink-soft text-sm leading-relaxed">
        {prompt.body_text}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={`Write your ${prompt.type === "essay" ? "essay" : "précis"} here…`}
        className="w-full min-h-[420px] rounded-xl border border-paper-line bg-white p-5 leading-relaxed text-ink placeholder:text-ink-soft/50 focus:border-redpen outline-none transition-colors font-body"
      />

      <div className="flex items-center justify-between mt-3 mb-8">
        <span
          className={`font-mono text-sm ${
            tooShort || tooLong ? "text-redpen" : "text-ink-soft"
          }`}
        >
          {wordCount} words <span className="text-ink-soft/60">(need {min}–{max})</span>
        </span>
      </div>

      {error && (
        <p className="text-sm text-redpen bg-redpen-light/60 rounded-lg px-4 py-3 mb-6">
          {error}
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="inline-flex items-center gap-2 rounded-full bg-redpen text-white px-6 py-3 font-medium hover:bg-redpen-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Grading your {prompt.type === "essay" ? "essay" : "précis"}…
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Submit for feedback
          </>
        )}
      </button>
      {submitting && (
        <p className="text-xs text-ink-soft mt-3">
          This calls the AI Feedback Engine — usually under 30 seconds.
        </p>
      )}
    </main>
  );
}

export default function SubmitPage() {
  return (
    <RequireAuth>
      <SubmitContent />
    </RequireAuth>
  );
}
