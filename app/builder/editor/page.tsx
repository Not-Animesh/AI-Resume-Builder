"use client";

import { ResumePreview } from "@/components/builder/preview/resume-preview";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { FileText } from "lucide-react";

export default function ResumeEditorPage() {
  const hasHydrated = useResumeStore(
    (state) => state._hasHydrated,
  );

  if (!hasHydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-muted/30">
        <div className="flex min-w-[300px] flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-2xl">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-muted border-t-primary" />

            <FileText className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-primary" />
          </div>

          <div className="w-full text-center">
            <h3 className="text-lg font-bold">
              Loading your workspace
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Preparing your resume builder...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main
      data-print-passthrough
      className="h-screen w-full overflow-hidden"
    >
      <ResumePreview />
    </main>
  );
}