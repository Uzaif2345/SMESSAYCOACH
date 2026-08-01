"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import RequireAuth from "@/components/RequireAuth";
import { FileText, ScrollText, Search } from "lucide-react";

type Prompt = {
  id: string;
  title: string;
  type: "essay" | "precis";
  difficulty: string | null;
  year: number | null;
  source_paper: string | null;
  body_text: string;
};

function PromptLibraryContent() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .listPrompts(typeFilter ? { type: typeFilter } : undefined)
      .then((data) => {
        if (!cancelled) setPrompts(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load prompts.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [typeFilter]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-redpen mb-2">
            Prompt library
          </p>
          <h1 className="font-display text-3xl font-semibold">
            Pick something to write.
          </h1>
        </div>

        <div className="flex gap-2">
          {[
            { value: "", label: "All" },
            { value: "essay", label: "Essay" },
            { value: "precis", label: "Précis" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                typeFilter === f.value
                  ? "bg-ink text-white"
                  : "bg-white border border-paper-line text-ink-soft hover:border-ink/30"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-ink-soft">Loading prompts…</p>}
      {error && (
        <p className="text-redpen bg-redpen-light/60 rounded-lg px-4 py-3 inline-block">
          {error}
        </p>
      )}

      {!loading && !error && prompts.length === 0 && (
        <div className="border border-dashed border-paper-line rounded-xl p-10 text-center">
          <Search className="w-6 h-6 text-ink-soft mx-auto mb-3" />
          <p className="text-ink-soft">
            No prompts yet. Ask an admin to add some from{" "}
            <code className="font-mono text-xs bg-ink-100 px-1.5 py-0.5 rounded">
              POST /api/prompts
            </code>
            .
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {prompts.map((p) => (
          <Link
            key={p.id}
            href={`/submit/${p.id}`}
            className="group bg-white border border-paper-line rounded-xl p-6 hover:shadow-paper hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-center gap-2 mb-3">
              {p.type === "essay" ? (
                <FileText className="w-4 h-4 text-redpen" />
              ) : (
                <ScrollText className="w-4 h-4 text-forest" />
              )}
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
                {p.type === "essay" ? "Essay" : "Précis"}
                {p.difficulty ? ` · ${p.difficulty}` : ""}
                {p.year ? ` · ${p.year}` : ""}
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-redpen transition-colors">
              {p.title}
            </h3>
            <p className="text-sm text-ink-soft line-clamp-2">{p.body_text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function PromptLibraryPage() {
  return (
    <RequireAuth>
      <PromptLibraryContent />
    </RequireAuth>
  );
}
