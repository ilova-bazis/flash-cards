export default function DeckLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-stone-800" />
        <div className="h-10 w-2/5 animate-pulse rounded bg-stone-800" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-stone-900" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-2xl bg-stone-900/60"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-2xl bg-stone-900/60" />
    </main>
  );
}
