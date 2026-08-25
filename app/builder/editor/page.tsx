"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
} from "next/navigation";

import {
  ResumePreview,
} from "@/components/builder/preview/resume-preview";

import {
  readResumeLibrary,
  readResumeSnapshot,
  setActiveResumeId,
} from "@/lib/store/resume-library";

import {
  resumeStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

import {
  FileText,
} from "lucide-react";

/**
 * ==========================================================
 * EDITOR CONTENT
 * ==========================================================
 *
 * This component is intentionally separated from the page
 * wrapper so useSearchParams() is rendered inside Suspense.
 *
 * This is required by Next.js 16 during production builds.
 */
function ResumeEditorContent() {
  const searchParams =
    useSearchParams();

  /**
   * Resume ID from:
   *
   * /builder/editor?id=<resume-id>
   */
  const resumeId =
    searchParams.get(
      "id",
    );

  /**
   * Zustand hydration.
   */
  const hasHydrated =
    useResumeStore(
      (state) =>
        state._hasHydrated,
    );

  const [
    isLoadingResume,
    setIsLoadingResume,
  ] = useState(true);

  const [
    resumeNotFound,
    setResumeNotFound,
  ] = useState(false);

  /**
   * ==========================================================
   * LOAD RESUME
   * ==========================================================
   */
  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    setIsLoadingResume(
      true,
    );

    /**
     * --------------------------------------------------------
     * If URL contains an ID, that ID is authoritative.
     * --------------------------------------------------------
     */
    if (resumeId) {
      const snapshot =
        readResumeSnapshot(
          resumeId,
        );

      /**
       * Resume does not exist.
       */
      if (!snapshot) {
        setResumeNotFound(
          true,
        );

        setIsLoadingResume(
          false,
        );

        return;
      }

      /**
       * Load ONLY this resume.
       *
       * Deep clone it so the editor doesn't accidentally
       * share nested references with localStorage data.
       */
      const clonedSnapshot =
        structuredClone(
          snapshot,
        );

      resumeStore().setState({
        resumeData:
          clonedSnapshot.resumeData,

        settings:
          clonedSnapshot.settings,

        document:
          clonedSnapshot.document,
      });

      /**
       * Mark this resume active.
       */
      setActiveResumeId(
        resumeId,
      );

      /**
       * Clear undo/redo history.
       */
      resumeStore()
        .temporal
        .getState()
        .clear();

      setResumeNotFound(
        false,
      );

      setIsLoadingResume(
        false,
      );

      return;
    }

    /**
     * --------------------------------------------------------
     * No ID in URL.
     *
     * Fall back to active library resume.
     * --------------------------------------------------------
     */
    const library =
      readResumeLibrary();

    const activeId =
      library.activeResumeId;

    if (activeId) {
      const snapshot =
        readResumeSnapshot(
          activeId,
        );

      if (snapshot) {
        const clonedSnapshot =
          structuredClone(
            snapshot,
          );

        resumeStore().setState({
          resumeData:
            clonedSnapshot.resumeData,

          settings:
            clonedSnapshot.settings,

          document:
            clonedSnapshot.document,
        });

        /**
         * Clear undo/redo history.
         */
        resumeStore()
          .temporal
          .getState()
          .clear();

        setResumeNotFound(
          false,
        );

        setIsLoadingResume(
          false,
        );

        return;
      }
    }

    /**
     * --------------------------------------------------------
     * No resume exists.
     * --------------------------------------------------------
     */
    setResumeNotFound(
      true,
    );

    setIsLoadingResume(
      false,
    );
  }, [
    hasHydrated,
    resumeId,
  ]);

  /**
   * ==========================================================
   * HYDRATION / RESUME LOADING
   * ==========================================================
   */
  if (
    !hasHydrated ||
    isLoadingResume
  ) {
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

  /**
   * ==========================================================
   * RESUME NOT FOUND
   * ==========================================================
   */
  if (resumeNotFound) {
    return (
      <main className="flex min-h-full items-center justify-center bg-background px-6">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>

          <h2 className="mt-5 text-lg font-semibold">
            Resume not found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            This resume may have been
            deleted or is no longer
            available.
          </p>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/builder";
            }}
            className="
              mt-6
              inline-flex
              h-10
              items-center
              rounded-xl
              bg-primary
              px-5
              text-sm
              font-medium
              text-primary-foreground
              transition-colors
              hover:bg-primary/90
            "
          >
            Back to resumes
          </button>
        </div>
      </main>
    );
  }

  /**
   * ==========================================================
   * EDITOR
   * ==========================================================
   */
  return (
    <main
      data-print-passthrough
      className="h-full w-full overflow-hidden"
    >
      <ResumePreview />
    </main>
  );
}

/**
 * ============================================================
 * PAGE
 * ============================================================
 *
 * Next.js 16 requires useSearchParams() to be rendered
 * beneath a Suspense boundary during production builds.
 */
export default function ResumeEditorPage() {
  return (
    <Suspense
      fallback={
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
      }
    >
      <ResumeEditorContent />
    </Suspense>
  );
}