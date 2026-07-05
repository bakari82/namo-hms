import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/session";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { DoctorDashboard } from "@/components/dashboard/doctor-dashboard";
import { NurseDashboard } from "@/components/dashboard/nurse-dashboard";
import { PatientVolumeChart } from "@/components/charts/patient-volume-chart";
import { RevenueBreakdownChart } from "@/components/charts/revenue-breakdown-chart";
import { DiagnosisFrequencyChart } from "@/components/charts/diagnosis-frequency-chart";
import { PaymentMethodChart } from "@/components/charts/payment-method-chart";
import { ROLE_LABELS } from "@/lib/constants";
import { formatKES } from "@/lib/utils";
import {
  dailyPatientVolume,
  dashboardSummary,
  diagnosisFrequency,
  paymentMethodSplit,
  recentActivity,
  revenueBreakdown,
} from "@/lib/mock/dashboard";
import type { MetricCard } from "@/types";

function AdminDashboard() {
  const metrics: MetricCard[] = [
    {
      label: "Patients Today",
      value: `${dashboardSummary.patientsToday.opd + dashboardSummary.patientsToday.ipd}`,
      delta: `${dashboardSummary.patientsToday.opd} OPD · ${dashboardSummary.patientsToday.ipd} IPD`,
      trend: "flat",
      icon: "Users",
      tone: "primary",
    },
    {
      label: "Revenue Today",
      value: formatKES(dashboardSummary.revenueToday),
      delta: `${formatKES(dashboardSummary.revenueThisMonth)} this month`,
      trend: "up",
      icon: "Wallet",
      tone: "accent",
    },
    {
      label: "Bed Occupancy",
      value: `${Math.round(dashboardSummary.bedOccupancyRate * 100)}%`,
      delta: "Across 3 wards",
      trend: "flat",
      icon: "BedDouble",
      tone: "primary",
    },
    {
      label: "Pending Lab Results",
      value: `${dashboardSummary.pendingLabResults}`,
      delta: "Awaiting technician",
      trend: "down",
      icon: "FlaskConical",
      tone: "warning",
    },
    {
      label: "Low Stock Medicines",
      value: `${dashboardSummary.lowStockMedicines}`,
      delta: "Below reorder level",
      trend: "down",
      icon: "PackageX",
      tone: "danger",
    },
    {
      label: "Appointment Completion",
      value: `${Math.round(dashboardSummary.appointmentCompletionRate * 100)}%`,
      delta: "Last 30 days",
      trend: "up",
      icon: "CalendarCheck",
      tone: "accent",
    },
  ];

  return (
    <div className="space-y-4">
      <QuickActions />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => (
          <StatCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard title="Daily Patient Volume" subtitle="Last 30 days · OPD vs IPD" >
          <PatientVolumeChart data={dailyPatientVolume} />
        </ChartCard>
        <ChartCard title="Revenue Breakdown" subtitle="This month by service category">
          <RevenueBreakdownChart data={revenueBreakdown} />
        </ChartCard>
        <ChartCard title="Payment Method Split" subtitle="This month">
          <PaymentMethodChart data={paymentMethodSplit} />
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard title="Diagnosis Frequency" subtitle="Most common diagnoses this month">
          <div className="xl:col-span-2">
            <DiagnosisFrequencyChart data={diagnosisFrequency} />
          </div>
        </ChartCard>
        <div className="xl:col-span-1">
          <ActivityFeed items={recentActivity} />
        </div>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-1">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-namo-neutral-dark">
          Welcome back, {user.fullName.split(" ")[0]}
        </h1>
        <p className="text-sm text-namo-neutral-mid">{ROLE_LABELS[user.role]} dashboard</p>
      </div>

      {(user.role === "super_admin" || user.role === "admin") && <AdminDashboard />}
      {user.role === "doctor" && <DoctorDashboard />}
      {user.role === "nurse" && <NurseDashboard />}
      {!["super_admin", "admin", "doctor", "nurse"].includes(user.role) && (
        <div className="rounded-card border border-namo-border bg-namo-card p-6 text-center">
          <p className="text-sm text-namo-neutral-mid">
            Your {ROLE_LABELS[user.role]} workspace is being built in a later phase. Use the sidebar
            to navigate to your module once it&apos;s available.
          </p>
        </div>
      )}
    </div>
  );
}
