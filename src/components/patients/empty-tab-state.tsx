export function EmptyTabState({ label }: { label: string }) {
  return (
    <div className="rounded-card border border-dashed border-namo-border bg-namo-surface p-8 text-center">
      <p className="text-sm text-namo-neutral-mid">No {label} recorded for this patient yet.</p>
    </div>
  );
}
