import { Activity } from "lucide-react";

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <div className="rounded-card border border-namo-border bg-namo-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Activity className="h-4 w-4 text-namo-neutral-mid" />
        <h3 className="text-sm font-semibold text-namo-neutral-dark">Recent Activity</h3>
      </div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 text-sm">
            <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-namo-secondary" />
            <p className="text-namo-neutral-dark">
              <span className="font-medium">{item.actor}</span> {item.action}{" "}
              <span className="font-medium">{item.target}</span>
              <span className="mt-0.5 block text-xs text-namo-neutral-mid">{item.time}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
