export default function StudyLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-6 py-12">
      <div className="h-6 w-32 animate-pulse rounded bg-stone-800" />
      <div className="h-12 w-1/2 animate-pulse rounded bg-stone-900" />
      <div className="h-6 w-1/3 animate-pulse rounded bg-stone-800" />
      <div className="h-[28rem] animate-pulse rounded-3xl bg-stone-900/60" />
    </main>
  );
}
