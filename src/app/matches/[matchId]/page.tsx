import React, { Suspense } from "react";
import { MatchHighlightsView } from "@/components/MatchHighlightsView";

async function MatchDetailContent({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  return <MatchHighlightsView matchId={matchId} />;
}

export default function MatchDetailPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading match highlights...
        </div>
      }
    >
      <MatchDetailContent params={params} />
    </Suspense>
  );
}
