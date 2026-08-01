import Link from "next/link";
import { FileText, Search, PenLine, BarChart3, Sparkles } from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Pick a prompt",
    body: "Browse real CSS/PMS past-paper essay and précis prompts, tagged by topic, year, and difficulty.",
    icon: Search,
  },
  {
    n: "02",
    title: "Write your attempt",
    body: "Submit directly on the platform. Word-count and format are checked before you send it in.",
    icon: PenLine,
  },
  {
    n: "03",
    title: "Get examiner-style feedback",
    body: "Your submission is scored against a real marking rubric, with notes pulled from your own writing.",
    icon: FileText,
  },
  {
    n: "04",
    title: "Track what to fix next",
    body: "Score trends and weak areas across every attempt, with the next prompt picked for you.",
    icon: BarChart3,
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-24 grid md:grid-cols-2 gap-14 items-center">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-redpen mb-4">
            For CSS &amp; PMS aspirants
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold leading-[1.1] mb-6">
            Feedback your essay
            <br />
            actually needs.
          </h1>
          <p className="text-ink-soft text-lg leading-relaxed mb-8 max-w-md">
            Not another mock test. Submit your essay or précis and get
            structured, examiner-style marking in minutes — the same rubric
            real CSS/PMS examiners use.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/register"
              className="rounded-full bg-redpen text-white px-6 py-3 font-medium hover:bg-redpen-dark transition-colors"
            >
              Start writing
            </Link>
            <Link
              href="/prompts"
              className="text-ink font-medium underline decoration-paper-line decoration-2 underline-offset-4 hover:decoration-redpen transition-colors"
            >
              Browse prompts
            </Link>
          </div>
        </div>

        {/* Signature element: a "graded exam script" card */}
        <div className="relative">
          <div className="absolute -inset-4 bg-paper-line/40 rounded-2xl rotate-2" aria-hidden />
          <div className="relative bg-white rounded-2xl shadow-paper p-8 -rotate-1 border border-paper-line">
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-xs text-ink-soft">
                CSS Essay · Attempt 3
              </span>
              <div className="w-14 h-14 rounded-full border-2 border-redpen flex items-center justify-center rotate-[-8deg]">
                <span className="font-mono font-semibold text-redpen text-lg">
                  78
                </span>
              </div>
            </div>
            <div className="space-y-2 mb-6">
              <div className="h-2 rounded bg-ink-100 w-full" />
              <div className="h-2 rounded bg-ink-100 w-11/12" />
              <div className="h-2 rounded bg-ink-100 w-full relative">
                <span className="absolute inset-0 border-b-2 border-redpen/70 rounded" style={{ width: "60%" }} />
              </div>
              <div className="h-2 rounded bg-ink-100 w-4/5" />
            </div>
            <div className="flex items-start gap-2 bg-redpen-light/60 rounded-lg p-3">
              <PenLine className="w-4 h-4 text-redpen mt-0.5 shrink-0" />
              <p className="text-sm text-redpen-dark leading-snug">
                Strong thesis, but paragraph 2 drifts from the question — tie
                it back to your central argument.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-ink text-paper py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex items-center gap-2 mb-12">
            <Sparkles className="w-4 h-4 text-redpen" />
            <h2 className="font-mono text-xs tracking-widest uppercase text-paper/60">
              How it works
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step) => (
              <div key={step.n}>
                <span className="font-mono text-3xl text-paper/25 font-semibold">
                  {step.n}
                </span>
                <h3 className="font-display text-xl font-semibold mt-3 mb-2">
                  {step.title}
                </h3>
                <p className="text-paper/60 text-sm leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why SMEssayCoach */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-2xl font-semibold mb-10">
          Nobody else is doing this well.
        </h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { name: "Muqabla", note: "MCQs, notes, past papers", gap: "No writing feedback at all" },
            { name: "Pak Imtehan", note: "MCQs, study materials", gap: "No writing feedback at all" },
            { name: "CEPI", note: "MCQs, notes", gap: "Early-stage, not structured" },
            { name: "Generic AI", note: "Anything", gap: "Vague, no examiner criteria" },
          ].map((c) => (
            <div key={c.name} className="border border-paper-line rounded-xl p-5 bg-white">
              <p className="font-display font-semibold mb-1">{c.name}</p>
              <p className="text-xs text-ink-soft mb-3">{c.note}</p>
              <p className="text-xs text-redpen font-medium">{c.gap}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
