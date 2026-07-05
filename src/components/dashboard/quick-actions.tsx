import Link from "next/link";
import { CalendarPlus, FileSpreadsheet, UserPlus } from "lucide-react";

const ACTIONS = [
  { label: "Register Patient", href: "/patients/register", icon: UserPlus },
  { label: "New Appointment", href: "/appointments/new", icon: CalendarPlus },
  { label: "New Invoice", href: "/billing/new", icon: FileSpreadsheet },
];

export function QuickActions() {
  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="inline-flex items-center gap-1.5 rounded-input border border-namo-border bg-namo-card px-3 py-1.5 text-sm font-medium text-namo-neutral-dark transition-colors hover:border-namo-primary hover:text-namo-primary"
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </div>
  );
}
