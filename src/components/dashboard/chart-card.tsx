export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-card border border-namo-border bg-namo-card p-4">
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-namo-neutral-dark">{title}</h3>
        {subtitle && <p className="text-xs text-namo-neutral-mid">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
