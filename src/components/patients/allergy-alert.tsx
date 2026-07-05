import { TriangleAlert } from "lucide-react";

export function AllergyAlert({ allergies }: { allergies: string[] | null }) {
  if (!allergies || allergies.length === 0) return null;

  return (
    <div className="flex items-start gap-2 rounded-card border border-namo-warning/30 bg-namo-warning/10 px-3 py-2 text-sm text-namo-warning">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <span className="font-semibold">Known allergies:</span> {allergies.join(", ")}
      </p>
    </div>
  );
}
