import React from "react";
import { CheckCircle2, Clock, Trash2 } from "lucide-react";
import { ClipStatus, ReelStatus } from "@/types/sidelinereel";

export function ClipStatusBadge({ status }: { status: ClipStatus }) {
  if (status === "reviewed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        Reviewed
      </span>
    );
  }
  if (status === "removed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
        <Trash2 className="h-3.5 w-3.5 text-red-600" />
        Removed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <Clock className="h-3.5 w-3.5 text-amber-600" />
      Pending Review
    </span>
  );
}

export function ReelStatusBadge({ status }: { status: ReelStatus }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        Approved &amp; Published
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
      <Clock className="h-3.5 w-3.5 text-amber-600" />
      Pending Review
    </span>
  );
}
