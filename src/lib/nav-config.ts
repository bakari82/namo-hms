import type { NavItem } from "@/types";

const ALL_STAFF = [
  "super_admin",
  "admin",
  "doctor",
  "nurse",
  "receptionist",
  "lab_technician",
  "pharmacist",
  "billing_officer",
] as const;

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: "LayoutDashboard",
    roles: [...ALL_STAFF],
  },
  {
    label: "Patients",
    href: "/patients",
    icon: "Users",
    roles: ["super_admin", "admin", "doctor", "nurse", "receptionist"],
    children: [
      { label: "All Patients", href: "/patients", icon: "List", roles: ["super_admin", "admin", "doctor", "nurse", "receptionist"] },
      { label: "Register Patient", href: "/patients/register", icon: "UserPlus", roles: ["super_admin", "receptionist", "nurse"] },
      { label: "Search", href: "/patients/search", icon: "Search", roles: ["super_admin", "admin", "doctor", "nurse", "receptionist"] },
    ],
  },
  {
    label: "Appointments",
    href: "/appointments",
    icon: "CalendarClock",
    roles: ["super_admin", "admin", "doctor", "receptionist"],
    children: [
      { label: "Today's Appointments", href: "/appointments", icon: "CalendarDays", roles: ["super_admin", "admin", "doctor", "receptionist"] },
      { label: "Calendar View", href: "/appointments/calendar", icon: "Calendar", roles: ["super_admin", "admin", "doctor", "receptionist"] },
      { label: "Book Appointment", href: "/appointments/new", icon: "CalendarPlus", roles: ["super_admin", "receptionist"] },
    ],
  },
  {
    label: "Clinical",
    href: "/clinical",
    icon: "Stethoscope",
    roles: ["super_admin", "doctor", "nurse"],
    children: [
      { label: "OPD Queue", href: "/clinical/opd", icon: "ListOrdered", roles: ["super_admin", "doctor", "nurse"] },
      { label: "IPD Wards", href: "/clinical/ipd", icon: "BedDouble", roles: ["super_admin", "doctor", "nurse"] },
      { label: "Visit Records", href: "/clinical/visits", icon: "FileText", roles: ["super_admin", "doctor", "nurse"] },
    ],
  },
  {
    label: "Laboratory",
    href: "/laboratory",
    icon: "FlaskConical",
    roles: ["super_admin", "doctor", "lab_technician"],
    children: [
      { label: "Pending Requests", href: "/laboratory", icon: "Clock", roles: ["super_admin", "lab_technician"] },
      { label: "Results Entry", href: "/laboratory/results", icon: "ClipboardEdit", roles: ["super_admin", "lab_technician"] },
      { label: "Lab Reports", href: "/laboratory/reports", icon: "FileBarChart", roles: ["super_admin", "admin", "lab_technician"] },
    ],
  },
  {
    label: "Pharmacy",
    href: "/pharmacy",
    icon: "Pill",
    roles: ["super_admin", "pharmacist"],
    children: [
      { label: "Prescriptions Queue", href: "/pharmacy", icon: "ClipboardList", roles: ["super_admin", "pharmacist"] },
      { label: "Inventory", href: "/pharmacy/inventory", icon: "Package", roles: ["super_admin", "pharmacist"] },
      { label: "Stock Movements", href: "/pharmacy/stock-movements", icon: "ArrowLeftRight", roles: ["super_admin", "pharmacist"] },
    ],
  },
  {
    label: "Billing",
    href: "/billing",
    icon: "Receipt",
    roles: ["super_admin", "admin", "billing_officer", "receptionist"],
    children: [
      { label: "Invoices", href: "/billing", icon: "FileSpreadsheet", roles: ["super_admin", "billing_officer", "receptionist"] },
      { label: "Payments", href: "/billing/payments", icon: "CreditCard", roles: ["super_admin", "billing_officer"] },
      { label: "Reports", href: "/billing/reports", icon: "TrendingUp", roles: ["super_admin", "admin", "billing_officer"] },
    ],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: "BarChart3",
    roles: ["super_admin", "admin"],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "Settings",
    roles: ["super_admin", "admin"],
  },
];

export function navForRole(role: string): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role as (typeof ALL_STAFF)[number]))
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) =>
        child.roles.includes(role as (typeof ALL_STAFF)[number]),
      ),
    }));
}
