import { Suspense } from "react";
import { MissionControl } from "@/components/MissionControl";

function LoadingFallback() {
  return (
    <div className="vt-canvas flex min-h-screen items-center justify-center px-6">
      <div
        role="status"
        aria-live="polite"
        className="vt-panel flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm text-slate-300"
      >
        <span
          className="h-2 w-2 rounded-full bg-sky-400"
          aria-hidden="true"
        />
        <span>
          Loading <span translate="no">VoiceTower</span> Mission Control…
        </span>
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
