// Phase 1 placeholder data for the dashboard UI, shaped exactly like the
// real Supabase query results will be. Swap for live queries in Phase 2
// once patients/visits/invoices have real rows to aggregate.

export const dashboardSummary = {
  patientsToday: { opd: 42, ipd: 11 },
  revenueToday: 186_450,
  revenueThisMonth: 4_218_900,
  bedOccupancyRate: 0.68,
  pendingLabResults: 7,
  lowStockMedicines: 5,
  appointmentCompletionRate: 0.87,
};

export const dailyPatientVolume = [
  { date: "Jun 05", opd: 38, ipd: 8 },
  { date: "Jun 06", opd: 41, ipd: 9 },
  { date: "Jun 07", opd: 35, ipd: 7 },
  { date: "Jun 08", opd: 29, ipd: 6 },
  { date: "Jun 09", opd: 44, ipd: 10 },
  { date: "Jun 10", opd: 47, ipd: 12 },
  { date: "Jun 11", opd: 39, ipd: 9 },
  { date: "Jun 12", opd: 43, ipd: 11 },
  { date: "Jun 13", opd: 40, ipd: 8 },
  { date: "Jun 14", opd: 36, ipd: 7 },
  { date: "Jun 15", opd: 45, ipd: 10 },
  { date: "Jun 16", opd: 48, ipd: 13 },
  { date: "Jun 17", opd: 41, ipd: 9 },
  { date: "Jun 18", opd: 37, ipd: 8 },
  { date: "Jun 19", opd: 42, ipd: 10 },
  { date: "Jun 20", opd: 46, ipd: 11 },
  { date: "Jun 21", opd: 39, ipd: 9 },
  { date: "Jun 22", opd: 33, ipd: 6 },
  { date: "Jun 23", opd: 44, ipd: 10 },
  { date: "Jun 24", opd: 49, ipd: 12 },
  { date: "Jun 25", opd: 41, ipd: 9 },
  { date: "Jun 26", opd: 38, ipd: 8 },
  { date: "Jun 27", opd: 43, ipd: 10 },
  { date: "Jun 28", opd: 47, ipd: 11 },
  { date: "Jun 29", opd: 40, ipd: 9 },
  { date: "Jun 30", opd: 36, ipd: 7 },
  { date: "Jul 01", opd: 45, ipd: 11 },
  { date: "Jul 02", opd: 48, ipd: 12 },
  { date: "Jul 03", opd: 44, ipd: 10 },
  { date: "Jul 04", opd: 42, ipd: 11 },
];

export const revenueBreakdown = [
  { category: "OPD Fees", amount: 1_420_000 },
  { category: "Laboratory", amount: 862_500 },
  { category: "Pharmacy", amount: 1_105_400 },
  { category: "IPD / Bed Charges", amount: 831_000 },
];

export const diagnosisFrequency = [
  { diagnosis: "Malaria", count: 128 },
  { diagnosis: "Upper Respiratory Tract Infection", count: 94 },
  { diagnosis: "Hypertension", count: 76 },
  { diagnosis: "Urinary Tract Infection", count: 61 },
  { diagnosis: "Type 2 Diabetes Mellitus", count: 53 },
  { diagnosis: "Gastroenteritis", count: 47 },
  { diagnosis: "Typhoid Fever", count: 34 },
];

export const paymentMethodSplit = [
  { method: "Cash", value: 1_680_000 },
  { method: "M-Pesa", value: 1_920_400 },
  { method: "NHIF", value: 512_000 },
  { method: "SHA", value: 106_500 },
];

export const recentActivity = [
  { id: "1", actor: "Dr. Naomi Ekales", action: "completed a visit for", target: "Ekaru Loyapan", time: "5 min ago" },
  { id: "2", actor: "Rispah Nakuwa (Nurse)", action: "recorded vitals for", target: "Chesire Namoru", time: "12 min ago" },
  { id: "3", actor: "Billing — Peter Emuria", action: "confirmed M-Pesa payment for", target: "INV-2026-004821", time: "18 min ago" },
  { id: "4", actor: "Lab — James Ekiru", action: "posted results for", target: "Full Haemogram (FBC)", time: "26 min ago" },
  { id: "5", actor: "Pharmacy — Grace Achieng", action: "dispensed prescription for", target: "Akiru Loriwo", time: "34 min ago" },
  { id: "6", actor: "Front Desk — Susan Areman", action: "registered new patient", target: "Ngikario Lokwang", time: "41 min ago" },
];

export const doctorDashboard = {
  todaysAppointments: [
    { id: "1", time: "08:30", patient: "Ekaru Loyapan", type: "Follow-up", status: "arrived" },
    { id: "2", time: "09:00", patient: "Chesire Namoru", type: "OPD Consultation", status: "scheduled" },
    { id: "3", time: "09:30", patient: "Akiru Loriwo", type: "OPD Consultation", status: "scheduled" },
    { id: "4", time: "10:15", patient: "Ngikario Lokwang", type: "Procedure", status: "scheduled" },
  ],
  admittedPatients: [
    { id: "1", name: "Nakiru Ebei", ward: "Female Ward", bed: "F-04", daysAdmitted: 3 },
    { id: "2", name: "Lokwang Ekidor", ward: "Male Ward", bed: "M-07", daysAdmitted: 1 },
  ],
  pendingLabResults: [
    { id: "1", patient: "Ekaru Loyapan", test: "Renal Function Test (U/E/Cr)" },
    { id: "2", patient: "Chesire Namoru", test: "Full Haemogram (FBC)" },
  ],
};

export const nurseDashboard = {
  vitalsDue: [
    { id: "1", patient: "Nakiru Ebei", ward: "Female Ward", bed: "F-04", lastRecorded: "6h ago" },
    { id: "2", patient: "Lokwang Ekidor", ward: "Male Ward", bed: "M-07", lastRecorded: "4h ago" },
  ],
  medicationDue: [
    { id: "1", patient: "Nakiru Ebei", medicine: "Ceftriaxone 1g Inj", time: "14:00" },
    { id: "2", patient: "Lokwang Ekidor", medicine: "IV Normal Saline 500ml", time: "15:00" },
  ],
};
