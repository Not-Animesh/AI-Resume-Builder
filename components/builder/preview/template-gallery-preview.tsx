"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { PaginatedResume } from "./canvas/paginated-resume";

import {
  ResumeStoreProvider,
  createDetachedStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

import { DocumentPreset } from "@/lib/schema/document";

interface TemplateGalleryPreviewProps {
  preset: DocumentPreset;
}

export function TemplateGalleryPreview({
  preset,
}: TemplateGalleryPreviewProps) {
  const sourceResumeData = useResumeStore(
    (state) => state.resumeData,
  );

  const sourceSettings = useResumeStore(
    (state) => state.settings,
  );

  const sourceDocument = useResumeStore(
    (state) => state.document,
  );

  /**
   * Create an isolated store for this preview.
   *
   * The real user's persisted resume is never changed.
   */
  const previewStore = useMemo(() => {
    const store = createDetachedStore({
      resumeData: sourceResumeData,
      settings: sourceSettings,
      document: sourceDocument,
    });

    /*
     * Apply the actual template preset to the detached store.
     *
     * This uses the exact same setPreset() logic as the editor.
     */
    store.getState().setPreset(preset.id);

    return store;
  }, [
    preset.id,
    sourceResumeData,
    sourceSettings,
    sourceDocument,
  ]);

  return (
    <ResumeStoreProvider store={previewStore}>
      <TemplateGalleryPaper />
    </ResumeStoreProvider>
  );
}

function TemplateGalleryPaper() {
  const settings = useResumeStore(
    (state) => state.settings,
  );

  const containerRef =
    useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(1);

  /*
   * Same paper width logic used by ResumePreview.
   */
  const paperWidth =
    settings.documentSize === "Letter"
      ? 816
      : 794;

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const updateScale = () => {
      const width = element.clientWidth;

      if (!width) {
        return;
      }

      setScale(
        Math.min(1, width / paperWidth),
      );
    };

    updateScale();

    const observer =
      new ResizeObserver(updateScale);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [paperWidth]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-muted/30"
    >
      <div
        className="absolute left-1/2 top-0 origin-top"
        style={{
          width: paperWidth,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: "top center",
        }}
      >
        <PaginatedResume
          pageWrapper={(page) => (
            <div
              className="relative overflow-hidden bg-white shadow-2xl ring-1 ring-black/10"
            >
              {page}
            </div>
          )}
        />
      </div>
    </div>
  );
}