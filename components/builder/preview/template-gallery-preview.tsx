"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  PaginatedResume,
} from "./canvas/paginated-resume";

import {
  ResumeStoreProvider,
  createDetachedStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

import {
  DocumentPreset,
} from "@/lib/schema/document";

interface TemplateGalleryPreviewProps {
  preset: DocumentPreset;
}

export function TemplateGalleryPreview({
  preset,
}: TemplateGalleryPreviewProps) {
  /*
   * We only need the current store here as a seed for
   * createDetachedStore().
   *
   * IMPORTANT:
   * The detached store is immediately reset below.
   * Therefore the user's actual resume data is NEVER
   * used as the template preview content.
   */
  const sourceResumeData =
    useResumeStore(
      (state) => state.resumeData,
    );

  const sourceSettings =
    useResumeStore(
      (state) => state.settings,
    );

  const sourceDocument =
    useResumeStore(
      (state) => state.document,
    );

  /*
   * Create a completely isolated store.
   *
   * This preview store:
   *
   * - does NOT save to localStorage
   * - does NOT affect the active resume
   * - does NOT use the user's blank/sample resume
   * - always starts from ZenithAI's built-in sample
   */
  const previewStore = useMemo(() => {
    const store =
      createDetachedStore({
        resumeData:
          sourceResumeData,

        settings:
          sourceSettings,

        document:
          sourceDocument,
      });

    /*
     * CRITICAL FIX
     *
     * Always restore the built-in sample resume.
     *
     * This means even if the user's active resume
     * is completely blank, template previews remain
     * populated.
     */
    store
      .getState()
      .resetResume();

    /*
     * Apply the template only to this detached
     * preview store.
     */
    store
      .getState()
      .setPreset(
        preset.id,
      );

    return store;
  }, [
    preset.id,
    sourceResumeData,
    sourceSettings,
    sourceDocument,
  ]);

  return (
    <ResumeStoreProvider
      store={previewStore}
    >
      <TemplateGalleryPaper />
    </ResumeStoreProvider>
  );
}

/* ============================================================
   TEMPLATE GALLERY PAPER
   ============================================================ */

function TemplateGalleryPaper() {
  const settings =
    useResumeStore(
      (state) => state.settings,
    );

  const containerRef =
    useRef<HTMLDivElement>(null);

  const [scale, setScale] =
    useState(1);

  /*
   * Same paper width logic used by
   * ResumePreview.
   */
  const paperWidth =
    settings.documentSize ===
    "Letter"
      ? 816
      : 794;

  useEffect(() => {
    const element =
      containerRef.current;

    if (!element) {
      return;
    }

    const updateScale = () => {
      const width =
        element.clientWidth;

      if (!width) {
        return;
      }

      setScale(
        Math.min(
          1,
          width / paperWidth,
        ),
      );
    };

    updateScale();

    const observer =
      new ResizeObserver(
        updateScale,
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [paperWidth]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-transparent"
    >
      <div
        className="absolute left-1/2 top-0 origin-top"
        style={{
          width: paperWidth,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin:
            "top center",
        }}
      >
        <PaginatedResume
          pageWrapper={(page) => (
            <div
              className="relative overflow-hidden bg-white shadow-2xl ring-1 ring-black/10"
              /*
               * The preview is VISUAL ONLY.
               * It is not an editing surface.
               */
              style={{
                pointerEvents:
                  "none",
              }}
            >
              {page}
            </div>
          )}
        />
      </div>
    </div>
  );
}