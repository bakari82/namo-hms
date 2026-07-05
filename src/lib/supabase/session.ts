import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { SessionUser } from "@/types";

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, department, avatar_url, employee_id, is_active")
    .eq("id", authUser.id)
    .single();

  if (!profile || !profile.is_active) return null;

  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role,
    department: profile.department,
    avatarUrl: profile.avatar_url,
    employeeId: profile.employee_id,
  };
});
