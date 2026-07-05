import type { UserRole } from "@/types/database";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string | null;
  avatarUrl: string | null;
  employeeId: string | null;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: UserRole[];
  children?: NavItem[];
}

export interface MetricCard {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  icon: string;
  tone?: "primary" | "accent" | "warning" | "danger";
}
