"use client";

import {
  EditingProvider,
  useEditing,
} from "@/components/builder/inline/editing-context";

import { SelectionToolbar } from "@/components/builder/inline/selection-toolbar";
import { SelectionRail } from "@/components/builder/inline/selection-rail";
import { toAtsText } from "@/lib/export/ats";
import { useDocument } from "@/lib/schema/use-document";
import { Inspector } from "@/components/builder/inspector/inspector";
import { ColumnFooter } from "@/components/builder/dnd/column-footer";
import { SectionDndProvider } from "@/components/builder/dnd/section-dnd";
import { BuilderToolbar } from "@/components/builder/toolbar/builder-toolbar";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { cn } from "@/lib/utils";
import { LeftSidebar } from "@/components/builder/left-sidebar/left-sidebar";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { ContentEditor } from "@/components/builder/content/content-editor";
import { ArrangeBoard } from "@/components/builder/arrange/arrange-board";
import { PaginatedResume } from "./canvas/paginated-resume";

import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Pencil,
  List,
} from "lucide-react";

export type BuilderMode =
  | "design"
  | "content"
  | "arrange";

/**
 * Editable paper sheet.
 *
 * This component is intentionally defensive about
 * dimensions so invalid values such as NaN or Infinity
 * can never reach the DOM style attribute.
 */
function EditableSheet({
  sheetRef,
  fitScale,
  paperHeight,
  outerWidth,
  sheetStyle,
  children,
}: {
  sheetRef: React.RefObject<HTMLDivElement | null>;
  fitScale: number;
  paperHeight: number;
  outerWidth: number;
  sheetStyle: React.CSSProperties;
  children: React.ReactNode;
}) {
  const { setActivePath } = useEditing();

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const sheet = sheetRef.current;
      const target = e.target as Node | null;

      if (!sheet || !target) {
        return;
      }

      if (
        sheet.contains(target) ||
        (target instanceof Element &&
          (
            target.closest(
              "[data-radix-popper-content-wrapper]",
            ) ||
            target.closest(
              "[data-keeps-selection]",
            )
          ))
      ) {
        return;
      }

      setActivePath(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePath(null);
      }
    };

    document.addEventListener(
      "mousedown",
      onPointerDown,
    );

    document.addEventListener(
      "keydown",
      onKeyDown,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        onPointerDown,
      );

      document.removeEventListener(
        "keydown",
        onKeyDown,
      );
    };
  }, [setActivePath, sheetRef]);

  /*
   * Never allow invalid CSS dimensions.
   */
  const safeScale =
    Number.isFinite(fitScale) &&
    fitScale > 0
      ? fitScale
      : 1;

  const safeWidth =
    Number.isFinite(outerWidth) &&
    outerWidth > 0
      ? outerWidth
      : 0;

  const safeHeight =
    Number.isFinite(paperHeight) &&
    paperHeight > 0
      ? paperHeight * safeScale
      : undefined;

  return (
    <div
      data-print-passthrough
      style={{
        width: safeWidth || undefined,
        height: safeHeight,
      }}
    >
      <div
        ref={sheetRef}
        data-print-passthrough
        className="relative origin-top-left"
        style={sheetStyle}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Right-side mode switcher.
 */
function ModeSwitcher({
  mode,
  onMode,
}: {
  mode: BuilderMode;
  onMode: (mode: BuilderMode) => void;
}) {
  return (
    <div className="border-b border-border bg-background px-3 py-3">
      <div className="grid grid-cols-3 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => onMode("design")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",
            mode === "design"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Design
        </button>

        <button
          type="button"
          onClick={() => onMode("content")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",
            mode === "content"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Pencil className="h-3.5 w-3.5" />
          Content
        </button>

        <button
          type="button"
          onClick={() => onMode("arrange")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",
            mode === "arrange"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <List className="h-3.5 w-3.5" />
          Arrange
        </button>
      </div>
    </div>
  );
}

export function ResumePreview() {
  const {
    resumeData,
    settings,
  } = useResumeStore();

  const doc = useDocument();

  const contentRef =
    useRef<HTMLDivElement>(null);

  const containerRef =
    useRef<HTMLDivElement>(null);

  const isDownloading = false;

  const [fitScale, setFitScale] =
    useState(1);

  const [zoom] =
    useState<"fit" | number>("fit");

  const [panelOpen, setPanelOpen] =
    useState(true);

  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [mode, setMode] =
    useState<BuilderMode>("design");

  const [pageCount, setPageCount] =
    useState(1);

  const [paperHeight, setPaperHeight] =
    useState(0);

  const scale =
    zoom === "fit"
      ? fitScale
      : zoom;

  /*
   * Always calculate a valid paper width.
   */
  const paperPxWidth =
    settings.documentSize === "Letter"
      ? 816
      : 794;

  /**
   * Calculate fit-to-width.
   */
  useEffect(() => {
    const el =
      containerRef.current;

    if (!el) {
      return;
    }

    const update = () => {
      const styles =
        getComputedStyle(el);

      const paddingLeft =
        parseFloat(
          styles.paddingLeft,
        ) || 0;

      const paddingRight =
        parseFloat(
          styles.paddingRight,
        ) || 0;

      const available =
        el.clientWidth -
        paddingLeft -
        paddingRight;

      /*
       * During initial rendering,
       * clientWidth can temporarily be 0.
       */
      if (
        !Number.isFinite(
          available,
        ) ||
        available <= 0
      ) {
        return;
      }

      const nextScale =
        Math.min(
          1,
          available /
            paperPxWidth,
        );

      /*
       * Never put NaN or Infinity
       * into React state.
       */
      if (
        Number.isFinite(
          nextScale,
        ) &&
        nextScale > 0
      ) {
        setFitScale(
          nextScale,
        );
      }
    };

    update();

    const observer =
      new ResizeObserver(
        update,
      );

    observer.observe(el);

    return () =>
      observer.disconnect();
  }, [
    paperPxWidth,
    sidebarOpen,
    panelOpen,
    mode,
  ]);

  /**
   * Track paper height.
   */
  useEffect(() => {
    const el =
      contentRef.current;

    if (!el) {
      return;
    }

    const updateHeight = () => {
      const height =
        el.offsetHeight;

      if (
        Number.isFinite(
          height,
        ) &&
        height >= 0
      ) {
        setPaperHeight(
          height,
        );
      }
    };

    const observer =
      new ResizeObserver(
        updateHeight,
      );

    observer.observe(el);

    updateHeight();

    return () =>
      observer.disconnect();
  }, []);

  /**
   * Print.
   */
  const handlePrint =
    async () => {
      await document.fonts?.ready;
      window.print();
    };

  /**
   * ATS text export.
   */
  const handleDownloadAts =
    () => {
      const text =
        toAtsText(
          doc,
          resumeData,
          settings,
        );

      const blob =
        new Blob(
          [text],
          {
            type:
              "text/plain;charset=utf-8",
          },
        );

      const url =
        URL.createObjectURL(
          blob,
        );

      const link =
        document.createElement(
          "a",
        );

      link.href = url;

      link.download =
        `${resumeData.personalInfo.fullName.replace(
          /\s+/g,
          "_",
        )}_Resume_ATS.txt`;

      document.body.appendChild(
        link,
      );

      link.click();

      document.body.removeChild(
        link,
      );

      URL.revokeObjectURL(
        url,
      );
    };

  /**
   * PDF download.
   */
  const handleDownloadPdf =
    async () => {
      const previous =
        document.title;

      document.title =
        `${resumeData.personalInfo.fullName.replace(
          /\s+/g,
          "_",
        )}_Resume`;

      await document.fonts?.ready;

      window.print();

      document.title =
        previous;
    };

  /*
   * Final safety check before
   * passing scale into CSS.
   */
  const safeScale =
    Number.isFinite(scale) &&
    scale > 0
      ? scale
      : 1;

  const safeOuterWidth =
    paperPxWidth *
    safeScale;

  return (
    <div
      data-print-passthrough
      className="relative flex h-full min-h-0 flex-col overflow-hidden bg-muted"
    >
      {/* TOP TOOLBAR */}

      <BuilderToolbar
        onPrint={handlePrint}
        onDownload={
          handleDownloadPdf
        }
        onDownloadAts={
          handleDownloadAts
        }
        onOpenPanel={() =>
          setPanelOpen(true)
        }
        pageCount={pageCount}
        isDownloading={
          isDownloading
        }
        onToggleSidebar={() =>
          setSidebarOpen(
            (open) => !open,
          )
        }
      />

      <EditingProvider editable>
        <SectionDndProvider>
          <div
            data-print-passthrough
            className="flex min-h-0 flex-1"
          >
            {/* LEFT SIDEBAR */}

            <div
              className={cn(
                "relative shrink-0 overflow-hidden border-r border-border bg-background transition-[width] duration-300 ease-out",
                sidebarOpen
                  ? "w-64"
                  : "w-0",
              )}
            >
              <div
                className={cn(
                  "h-full w-64 transition-opacity duration-200",
                  sidebarOpen
                    ? "opacity-100"
                    : "pointer-events-none opacity-0",
                )}
              >
                <LeftSidebar
                  open={
                    sidebarOpen
                  }
                />
              </div>
            </div>

            {/* CENTER AREA */}

            <div className="relative flex min-w-0 flex-1 flex-col">
              {/* Re-open sidebar button */}

              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() =>
                    setSidebarOpen(
                      true,
                    )
                  }
                  aria-label="Show sidebar"
                  className="absolute left-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background shadow-sm transition-colors hover:bg-accent"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}

              <div className="flex min-h-0 flex-1">
                {/* RESUME / CONTENT */}

                <div
                  ref={
                    containerRef
                  }
                  data-print-passthrough
                  className={cn(
                    "min-w-0 flex-1 overflow-auto bg-muted/30",
                    mode === "design"
                      ? "flex justify-center p-2 sm:p-6 lg:p-8"
                      : "p-0",
                  )}
                >
                  {mode ===
                    "content" && (
                    <ContentEditor />
                  )}

                  {mode ===
                    "arrange" && (
                    <ArrangeBoard />
                  )}

                  <div
                    className={
                      mode ===
                      "design"
                        ? undefined
                        : "hidden"
                    }
                  >
                    <EditableSheet
                      sheetRef={
                        contentRef
                      }
                      fitScale={
                        safeScale
                      }
                      paperHeight={
                        paperHeight
                      }
                      outerWidth={
                        safeOuterWidth
                      }
                      sheetStyle={{
                        fontFamily:
                          settings.fontFamily,

                        width:
                          paperPxWidth,

                        transform:
                          `scale(${safeScale})`,
                      }}
                    >
                      <PaginatedResume
                        editable={
                          true
                        }
                        onPageCount={
                          setPageCount
                        }
                        columnFooter={(
                          column,
                          pageIndex,
                          freeSpace,
                          count,
                        ) => (
                          <ColumnFooter
                            column={
                              column
                            }
                            page={
                              pageIndex
                            }
                            freeSpace={
                              freeSpace
                            }
                            index={
                              count
                            }
                          />
                        )}
                        pageWrapper={(
                          page,
                        ) => (
                          <div
                            className="relative shadow-xl ring-1 ring-black/10"
                            data-print-passthrough
                          >
                            {
                              page
                            }
                          </div>
                        )}
                      />
                    </EditableSheet>
                  </div>
                </div>

                {/* RIGHT PANEL */}

                <aside
                  className={cn(
                    "relative flex shrink-0 flex-col border-l border-border bg-background transition-[width] duration-300 ease-out",
                    panelOpen
                      ? "w-[340px]"
                      : "w-0 overflow-hidden",
                  )}
                >
                  {panelOpen && (
                    <>
                      <div className="flex items-center justify-between border-b border-border px-4 py-3">
                        <div>
                          <h2 className="text-sm font-semibold">
                            Editor
                          </h2>

                          <p className="text-xs text-muted-foreground">
                            Customize your resume
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setPanelOpen(
                              false,
                            )
                          }
                          aria-label="Hide editor panel"
                          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>

                      {/* DESIGN / CONTENT / ARRANGE */}

                      <ModeSwitcher
                        mode={mode}
                        onMode={
                          setMode
                        }
                      />

                      <div className="min-h-0 flex-1 overflow-auto">
                        {mode ===
                          "design" && (
                          <Inspector
                            open={
                              panelOpen
                            }
                            onOpenChange={
                              setPanelOpen
                            }
                          />
                        )}

                        {mode ===
                          "content" && (
                          <ContentEditor />
                        )}

                        {mode ===
                          "arrange" && (
                          <ArrangeBoard />
                        )}
                      </div>
                    </>
                  )}
                </aside>

                {/* REOPEN RIGHT PANEL */}

                {!panelOpen && (
                  <button
                    type="button"
                    onClick={() =>
                      setPanelOpen(
                        true,
                      )
                    }
                    aria-label="Show editor panel"
                    className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background shadow-sm transition-colors hover:bg-accent"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* SELECTION CONTROLS */}

          <SelectionToolbar />
          <SelectionRail />
        </SectionDndProvider>
      </EditingProvider>
    </div>
  );
}