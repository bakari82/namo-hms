"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import { patientFormSchema } from "@/lib/validators/patient";

export type PatientActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

function parsePatientForm(formData: FormData) {
  return patientFormSchema.safeParse({
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    date_of_birth: formData.get("date_of_birth"),
    gender: formData.get("gender"),
    national_id: formData.get("national_id") ?? "",
    phone: formData.get("phone") ?? "",
    next_of_kin_name: formData.get("next_of_kin_name") ?? "",
    next_of_kin_phone: formData.get("next_of_kin_phone") ?? "",
    next_of_kin_relationship: formData.get("next_of_kin_relationship") ?? "",
    blood_group: formData.get("blood_group") ?? "",
    allergies: formData.get("allergies") ?? "",
    nhif_number: formData.get("nhif_number") ?? "",
    sha_number: formData.get("sha_number") ?? "",
  });
}

export async function createPatient(
  _prevState: PatientActionState,
  formData: FormData,
): Promise<PatientActionState> {
  const user = await getSessionUser();
  if (!user || !["super_admin", "receptionist", "nurse", "doctor"].includes(user.role)) {
    return { error: "You do not have permission to register patients." };
  }

  const parsed = parsePatientForm(formData);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const data = parsed.data;
  const allergies = data.allergies
    ? data.allergies
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean)
    : [];

  let photoUrl: string | null = null;
  const photoFile = formData.get("photo");
  if (photoFile instanceof File && photoFile.size > 0) {
    const ext = photoFile.name.split(".").pop() ?? "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("patient-photos")
      .upload(path, photoFile, { contentType: photoFile.type, upsert: false });

    if (!uploadError) {
      const { data: publicUrl } = supabase.storage.from("patient-photos").getPublicUrl(path);
      photoUrl = publicUrl.publicUrl;
    }
  }

  const { data: inserted, error } = await supabase
    .from("patients")
    .insert({
      first_name: data.first_name,
      last_name: data.last_name,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      national_id: data.national_id || null,
      phone: data.phone || null,
      next_of_kin_name: data.next_of_kin_name || null,
      next_of_kin_phone: data.next_of_kin_phone || null,
      next_of_kin_relationship: data.next_of_kin_relationship || null,
      blood_group: data.blood_group || null,
      allergies: allergies.length > 0 ? allergies : null,
      nhif_number: data.nhif_number || null,
      sha_number: data.sha_number || null,
      photo_url: photoUrl,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return { error: `Could not register patient: ${error?.message ?? "unknown error"}` };
  }

  revalidatePath("/patients");
  redirect(`/patients/${inserted.id}`);
}

export async function searchPatients(query: string) {
  if (!query.trim()) return [];

  const supabase = await createClient();
  const term = query.trim();

  const { data, error } = await supabase
    .from("patients")
    .select("id, patient_number, first_name, last_name, phone, date_of_birth, gender")
    .or(
      `first_name.ilike.%${term}%,last_name.ilike.%${term}%,patient_number.ilike.%${term}%,phone.ilike.%${term}%,national_id.ilike.%${term}%`,
    )
    .eq("is_active", true)
    .order("last_name", { ascending: true })
    .limit(20);

  if (error) return [];
  return data;
}

export type ListPatientsParams = {
  page?: number;
  pageSize?: number;
  query?: string;
  gender?: string;
};

export async function listPatients({ page = 1, pageSize = 20, query, gender }: ListPatientsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("patients")
    .select(
      "id, patient_number, first_name, last_name, phone, date_of_birth, gender, blood_group, registration_date",
      { count: "exact" },
    )
    .eq("is_active", true);

  if (query?.trim()) {
    const term = query.trim();
    request = request.or(
      `first_name.ilike.%${term}%,last_name.ilike.%${term}%,patient_number.ilike.%${term}%,phone.ilike.%${term}%`,
    );
  }

  if (gender === "male" || gender === "female" || gender === "other") {
    request = request.eq("gender", gender);
  }

  const { data, count, error } = await request
    .order("registration_date", { ascending: false })
    .range(from, to);

  if (error) return { rows: [], count: 0 };
  return { rows: data ?? [], count: count ?? 0 };
}

export async function getPatientById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("patients").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}
