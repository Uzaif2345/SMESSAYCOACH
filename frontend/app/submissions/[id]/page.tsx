"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import RequireAuth from "@/components/RequireAuth";
import ScoreStamp from "@/components/ScoreStamp";
import { PenLine, ArrowLeft, AlertTriangle } from "lucide-react";

const ESSAY_DIMENSIONS = [
  { key: "grammar_score", label: "Grammar & Language" },
  { key: "structure_score", label: "Structure & Organisation" },
  { key: "argument_score", label: "Argument Quality" },
  { key: "relevance_score", label: "Relevance & Coverage" },
  { key: "presentation_score", label: "Presentation" },
];

const PRECIS_DIMENSIONS = [
  { key: "compression_score", label: "Compression Accuracy" },
  { key: "meaning_score", label: "Meaning Preservation" },
  { key: "grammar_score", label: "Grammar & Language" },
  { key: "coherence_score", label: "Coherence" },
];

function DimensionBar({ label, score }: { label: string; score: number | null }) {
  const value = typeof score === "number" ? Math.round(score) : null;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-ink">{label}</span>
        <span className="font-mono text-ink-soft">{value ?? "—"}</span>
      </div>
      <div className="h-2 rounded-full bg-ink-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${
            value === null ? "bg-transparent" : value >= 70 ? "bg-forest" : value >= 50 ? "bg-amber-500" : "bg-redpen"
          }`}
          style={{ width: `${value ?? 0}%` }}
        />
      </div>
    </div>
  );
}

function ReportContent() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSubmission(id)
      .then(setData)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Couldn't load this report.")
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-6 py-16 text-ink-soft">Loading your feedback…</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-redpen bg-redpen-light/60 rounded-lg px-4 py-3 inline-block">{error}</p>
      </div>
    );
  }

  const { submission, feedback_report: report } = data;

  if (!report) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-5">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-800">
            This submission doesn&apos;t have a feedback report yet. The AI Feedback Engine
            may still be running, or it failed — check the backend logs.
          </p>
        </div>
      </div>
    );
  }

  const dims = submission.type === "essay" ? ESSAY_DIMENSIONS : PRECIS_DIMENSIONS;
  const feedbackJson = report.feedback_json ?? {};
  const dimensionScores = feedbackJson.dimension_scores ?? {};
  const examples: { dimension: string; quote_from_submission: string; comment: string }[] =
    feedbackJson.examples ?? [];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link
        href="/prompts"
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to prompt library
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-4 mb-10">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-redpen mb-2">
            Feedback report
          </p>
          <h1 className="font-display text-3xl font-semibold">
            {submission.type === "essay" ? "Essay" : "Précis"} · {submission.word_count} words
          </h1>
        </div>
        <ScoreStamp score={report.overall_score} />
      </div>

      <div className="grid md:grid-cols-5 gap-10">
        {/* Left: dimension scores + submission text */}
        <div className="md:col-span-3 space-y-8">
          <div className="bg-white border border-paper-line rounded-xl p-6 space-y-5">
            <h2 className="font-display font-semibold text-lg">Scores by dimension</h2>
            {dims.map((d) => (
              <DimensionBar
                key={d.key}
                label={d.label}
                score={dimensionScores[d.key] ?? report[d.key] ?? null}
              />
            ))}
          </div>

          <div>
            <h2 className="font-display font-semibold text-lg mb-3">Your submission</h2>
            <div className="bg-white border border-paper-line rounded-xl p-6 whitespace-pre-wrap leading-relaxed text-ink text-sm max-h-[500px] overflow-y-auto">
              {submission.content}
            </div>
          </div>
        </div>

        {/* Right: margin annotations, the signature element */}
        <div className="md:col-span-2">
          <h2 className="font-display font-semibold text-lg mb-3 flex items-center gap-2">
            <PenLine className="w-4 h-4 text-redpen" />
            Examiner&apos;s notes
          </h2>
          <div className="space-y-4">
            {examples.length === 0 && (
              <p className="text-sm text-ink-soft">No specific notes were returned for this submission.</p>
            )}
            {examples.map((ex, i) => (
              <div
                key={i}
                className="bg-redpen-light/50 border-l-4 border-redpen rounded-r-lg p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-wide text-redpen-dark mb-1.5">
                  {ex.dimension}
                </p>
                {ex.quote_from_submission && (
                  <p className="text-sm italic text-ink-soft mb-1.5">
                    &ldquo;{ex.quote_from_submission}&rdquo;
                  </p>
                )}
                <p className="text-sm text-ink leading-snug">{ex.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ReportPage() {
  return (
    <RequireAuth>
      <ReportContent />
    </RequireAuth>
  );
}
