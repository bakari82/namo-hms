import type { Metadata } from "next";
import { OpdQueueList } from "@/components/clinical/opd-queue-list";
import { StartVisitForm } from "@/components/clinical/start-visit-form";
import { listOpdQueue } from "@/lib/actions/clinical";

export const metadata: Metadata = { title: "OPD Queue — NAMO HMS" };

export default async function OpdQueuePage() {
  const queue = await listOpdQueue();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">OPD Queue</h1>
        <p className="text-sm text-namo-neutral-mid">{queue.length} active visits</p>
      </div>

      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Start Walk-in Visit</h2>
        <StartVisitForm />
      </div>

      <OpdQueueList queue={queue} />
    </div>
  );
}
