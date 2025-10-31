import Link from "next/link";

export default function StudyNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
          Session Unavailable
        </p>
        <h1 className="text-3xl font-semibold text-white">
          We couldn&apos;t launch that study mode.
        </h1>
        <p className="text-sm text-stone-400">
          Double-check the deck letter or pick another mode from the dashboard.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-full border border-emerald-500/60 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/10"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
