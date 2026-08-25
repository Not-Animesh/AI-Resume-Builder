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
      <main className="flex min-h-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-muted border-t-primary" />

            <FileText className="h-5 w-5 text-primary" />
          </div>

          <div className="text-center">
            <h2 className="text-sm font-semibold">
              Loading your workspace
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Preparing your resume builder...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      data-print-passthrough
      className="h-full w-full overflow-hidden"
    >
      <ResumePreview />
    </main>
  );
}