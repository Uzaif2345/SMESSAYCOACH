"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { CheckCircle2 } from "lucide-react";

const links = [
  { href: "/prompts", label: "Prompt Library" },
  { href: "/progress", label: "My Progress" },
];

export default function Nav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <header className="bg-ink text-paper sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg tracking-tight">
          <CheckCircle2 className="w-5 h-5 text-redpen" strokeWidth={2.5} />
          SMEssayCoach
        </Link>

        {user && (
          <nav className="hidden sm:flex items-center gap-8 font-body text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`transition-colors hover:text-white ${
                  pathname === l.href ? "text-white" : "text-paper/70"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4 font-body text-sm">
          {user ? (
            <>
              <span className="hidden md:inline text-paper/60">
                {user.name} · {user.exam_type ?? "—"}
              </span>
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="rounded-full border border-paper/30 px-4 py-1.5 hover:bg-paper/10 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-paper/80 hover:text-white transition-colors">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-redpen px-4 py-1.5 font-medium hover:bg-redpen-dark transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
