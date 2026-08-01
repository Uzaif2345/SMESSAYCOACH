"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import RequireAuth from "@/components/RequireAuth";
import { TrendingUp, Target } from "lucide-react";

const LABELS: Record<string, string> = {
  grammar_score: "Grammar & Language",
  structure_score: "Structure & Organisation",
  argument_score: "Argument Quality",
  vocabulary_score: "Vocabulary",
  compression_score: "Compression Accuracy",
};

function ProgressContent() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProgress()
      .then(setData)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Couldn't load your progress.")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-6 py-16 text-ink-soft">Loading your progress…</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-redpen bg-redpen-light/60 rounded-lg px-4 py-3 inline-block">{error}</p>
      </div>
    );
  }

  const trend: { date: string; overall_score: number }[] = data.score_trend ?? [];
  const weakAreas: { dimension: string; average_score: number }[] = data.weak_areas ?? [];
  const maxScore = Math.max(100, ...trend.map((t) => t.overall_score ?? 0));

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="font-mono text-xs tracking-widest uppercase text-redpen mb-2">
        My progress
      </p>
      <h1 className="font-display text-3xl font-semibold mb-2">
        {data.total_submissions} submission{data.total_submissions === 1 ? "" : "s"} so far.
      </h1>
      <p className="text-ink-soft mb-10">
        Track how your scores are trending and where to focus next.
      </p>

      {data.total_submissions === 0 ? (
        <div className="border border-dashed border-paper-line rounded-xl p-10 text-center">
          <Target className="w-6 h-6 text-ink-soft mx-auto mb-3" />
          <p className="text-ink-soft">
            No submissions yet — head to the prompt library to write your first attempt.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-3">
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-forest" />
              Score trend
            </h2>
            <div className="bg-white border border-paper-line rounded-xl p-6 flex items-end gap-3 h-64">
              {trend.map((t, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                  <span className="font-mono text-xs text-ink-soft">
                    {Math.round(t.overall_score ?? 0)}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-redpen/80"
                    style={{
                      height: `${((t.overall_score ?? 0) / maxScore) * 100}%`,
                      minHeight: "4px",
                    }}
                  />
                  <span className="font-mono text-[10px] text-ink-soft/70">
                    {new Date(t.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-redpen" />
              Weakest areas
            </h2>
            <div className="space-y-3">
              {weakAreas.map((w) => (
                <div
                  key={w.dimension}
                  className="bg-white border border-paper-line rounded-xl p-4 flex items-center justify-between"
                >
                  <span className="text-sm text-ink">
                    {LABELS[w.dimension] ?? w.dimension}
                  </span>
                  <span className="font-mono text-sm text-redpen font-semibold">
                    {Math.round(w.average_score)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProgressPage() {
  return (
    <RequireAuth>
      <ProgressContent />
    </RequireAuth>
  );
}
