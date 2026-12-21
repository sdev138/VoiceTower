import { Suspense } from "react";
import { MissionControl } from "@/components/MissionControl";

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-zinc-950 vt-grid-bg flex items-center justify-center px-6">
      <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/80 px-5 py-3 text-sm text-zinc-300">
        <span
          className="h-2 w-2 rounded-full bg-sky-400"
          aria-hidden="true"
        />
        Loading VoiceTower Mission Control…
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <MissionControl />
    </Suspense>
  );
}
