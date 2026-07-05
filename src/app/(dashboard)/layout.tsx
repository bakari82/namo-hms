import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/session";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-namo-surface">
      <Sidebar role={sessionUser.role} />
      <div className="flex min-h-screen flex-1 flex-col">
        <Header user={sessionUser} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
