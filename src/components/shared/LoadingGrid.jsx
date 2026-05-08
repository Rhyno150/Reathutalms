import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array(count).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-200/60">
          <Skeleton className="aspect-video w-full" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex gap-3 pt-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}