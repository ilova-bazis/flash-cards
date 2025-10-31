interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  trailing?: React.ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  trailing,
}: SectionHeadingProps) {
  return (
    <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-stone-300">{description}</p>
        )}
      </div>
      {trailing}
    </header>
  );
}
