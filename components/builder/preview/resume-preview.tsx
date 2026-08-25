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

/* ============================================================
 * HELPERS
 * ============================================================ */

/**
 * Wait until every image currently inside the given element
 * has either loaded or failed.
 *
 * A failed image should not block PDF printing forever.
 */
async function waitForImages(
  root: HTMLElement,
) {
  const images =
    Array.from(
      root.querySelectorAll("img"),
    );

  if (images.length === 0) {
    return;
  }

  await Promise.all(
    images.map(
      (image) => {
        if (
          image.complete
        ) {
          return Promise.resolve();
        }

        return new Promise<void>(
          (resolve) => {
            const finish =
              () => {
                image.removeEventListener(
                  "load",
                  finish,
                );

                image.removeEventListener(
                  "error",
                  finish,
                );

                resolve();
              };

            image.addEventListener(
              "load",
              finish,
            );

            image.addEventListener(
              "error",
              finish,
            );
          },
        );
      },
    ),
  );
}

/**
 * Give the browser a couple of rendering frames before
 * opening the print dialog.
 *
 * This allows layout, fonts and image dimensions to settle.
 */
async function waitForLayout() {
  await new Promise<void>(
    (resolve) => {
      requestAnimationFrame(
        () => {
          requestAnimationFrame(
            () => {
              resolve();
            },
          );
        },
      );
    },
  );
}

/**
 * Create a safe filename.
 */
function buildResumeFilename(
  fullName: string,
) {
  const cleanName =
    fullName
      .trim()
      .replace(
        /[<>:"/\\|?*\x00-\x1F]/g,
        "",
      )
      .replace(
        /\s+/g,
        "_",
      );

  return (
    cleanName ||
    "Resume"
  );
}

/* ============================================================
 * EDITABLE PAPER SHEET
 * ============================================================ */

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
  sheetRef: React.RefObject<
    HTMLDivElement | null
  >;

  fitScale: number;

  paperHeight: number;

  outerWidth: number;

  sheetStyle: React.CSSProperties;

  children: React.ReactNode;
}) {
  const {
    setActivePath,
  } = useEditing();

  useEffect(() => {
    const onPointerDown =
      (e: MouseEvent) => {
        const sheet =
          sheetRef.current;

        const target =
          e.target as Node | null;

        if (
          !sheet ||
          !target
        ) {
          return;
        }

        if (
          sheet.contains(
            target,
          ) ||
          (target instanceof
            Element &&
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

        setActivePath(
          null,
        );
      };

    const onKeyDown =
      (e: KeyboardEvent) => {
        if (
          e.key ===
          "Escape"
        ) {
          setActivePath(
            null,
          );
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
  }, [
    setActivePath,
    sheetRef,
  ]);

  /*
   * Never allow invalid CSS dimensions.
   */
  const safeScale =
    Number.isFinite(
      fitScale,
    ) &&
    fitScale > 0
      ? fitScale
      : 1;

  const safeWidth =
    Number.isFinite(
      outerWidth,
    ) &&
    outerWidth > 0
      ? outerWidth
      : 0;

  const safeHeight =
    Number.isFinite(
      paperHeight,
    ) &&
    paperHeight > 0
      ? paperHeight *
        safeScale
      : undefined;

  return (
    <div
      data-print-passthrough
      style={{
        width:
          safeWidth ||
          undefined,

        height:
          safeHeight,
      }}
    >
      <div
        ref={sheetRef}
        data-print-passthrough
        className="relative origin-top-left"
        style={
          sheetStyle
        }
      >
        {children}
      </div>
    </div>
  );
}

/* ============================================================
 * MODE SWITCHER
 * ============================================================ */

function ModeSwitcher({
  mode,
  onMode,
}: {
  mode: BuilderMode;

  onMode: (
    mode: BuilderMode,
  ) => void;
}) {
  return (
    <div className="border-b border-border bg-background px-3 py-3">
      <div className="grid grid-cols-3 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() =>
            onMode("design")
          }
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",

            mode ===
              "design"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutDashboard className="h-3.5 w-3.5" />

          Design
        </button>

        <button
          type="button"
          onClick={() =>
            onMode("content")
          }
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",

            mode ===
              "content"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Pencil className="h-3.5 w-3.5" />

          Content
        </button>

        <button
          type="button"
          onClick={() =>
            onMode("arrange")
          }
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all",

            mode ===
              "arrange"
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

/* ============================================================
 * RESUME PREVIEW
 * ============================================================ */

export function ResumePreview() {
  const {
    resumeData,
    settings,
  } = useResumeStore();

  const doc =
    useDocument();

  const contentRef =
    useRef<HTMLDivElement>(
      null,
    );

  const containerRef =
    useRef<HTMLDivElement>(
      null,
    );

  const [
    isDownloading,
    setIsDownloading,
  ] = useState(false);

  const [
    fitScale,
    setFitScale,
  ] = useState(1);

  const [zoom] =
    useState<
      "fit" | number
    >("fit");

  const [
    panelOpen,
    setPanelOpen,
  ] = useState(true);

  const [
    sidebarOpen,
    setSidebarOpen,
  ] = useState(true);

  const [
    mode,
    setMode,
  ] =
    useState<BuilderMode>(
      "design",
    );

  const [
    pageCount,
    setPageCount,
  ] = useState(1);

  const [
    paperHeight,
    setPaperHeight,
  ] = useState(0);

  const scale =
    zoom === "fit"
      ? fitScale
      : zoom;

  /*
   * Always calculate a valid paper width.
   */

  const paperPxWidth =
    settings.documentSize ===
    "Letter"
      ? 816
      : 794;

  /* ==========================================================
   * FIT TO WIDTH
   * ========================================================== */

  useEffect(() => {
    const el =
      containerRef.current;

    if (!el) {
      return;
    }

    const update =
      () => {
        const styles =
          getComputedStyle(
            el,
          );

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

    observer.observe(
      el,
    );

    return () =>
      observer.disconnect();
  }, [
    paperPxWidth,
    sidebarOpen,
    panelOpen,
    mode,
  ]);

  /* ==========================================================
   * PAPER HEIGHT
   * ========================================================== */

  useEffect(() => {
    const el =
      contentRef.current;

    if (!el) {
      return;
    }

    const updateHeight =
      () => {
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

    observer.observe(
      el,
    );

    updateHeight();

    return () =>
      observer.disconnect();
  }, []);

  /* ==========================================================
   * PRINT
   * ========================================================== */

  const handlePrint =
    async () => {
      await printResume({
        root:
          contentRef.current,
        documentSize:
          settings.documentSize,
        fullName:
          resumeData
            .personalInfo
            .fullName,
      });
    };

  /* ==========================================================
   * ATS TEXT EXPORT
   * ========================================================== */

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

      link.href =
        url;

      link.download =
        `${buildResumeFilename(
          resumeData
            .personalInfo
            .fullName,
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

  /* ==========================================================
   * PDF DOWNLOAD
   * ========================================================== */

  const handleDownloadPdf =
    async () => {
      if (
        isDownloading
      ) {
        return;
      }

      setIsDownloading(
        true,
      );

      try {
        await printResume({
          root:
            contentRef.current,

          documentSize:
            settings.documentSize,

          fullName:
            resumeData
              .personalInfo
              .fullName,
        });
      } finally {
        setIsDownloading(
          false,
        );
      }
    };

  /*
   * Final safety check before
   * passing scale into CSS.
   */

  const safeScale =
    Number.isFinite(
      scale,
    ) &&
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
      {/* ======================================================
          TOP TOOLBAR
      ====================================================== */}

      <BuilderToolbar
        onPrint={
          handlePrint
        }
        onDownload={
          handleDownloadPdf
        }
        onDownloadAts={
          handleDownloadAts
        }
        onOpenPanel={() =>
          setPanelOpen(true)
        }
        pageCount={
          pageCount
        }
        isDownloading={
          isDownloading
        }
        onToggleSidebar={() =>
          setSidebarOpen(
            (open) =>
              !open,
          )
        }
      />

      <EditingProvider
        editable
      >
        <SectionDndProvider>
          <div
            data-print-passthrough
            className="flex min-h-0 flex-1"
          >
            {/* ==================================================
                LEFT SIDEBAR
            ================================================== */}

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

            {/* ==================================================
                CENTER AREA
            ================================================== */}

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
                {/* ==================================================
                    RESUME / CONTENT
                ================================================== */}

                <div
                  ref={
                    containerRef
                  }
                  data-print-passthrough
                  className={cn(
                    "min-w-0 flex-1 overflow-auto bg-muted/30",

                    mode ===
                      "design"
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
                        editable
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
                            data-resume-print-page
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

                {/* ==================================================
                    RIGHT PANEL
                ================================================== */}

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

                {/* ==================================================
                    REOPEN RIGHT PANEL
                ================================================== */}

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

          {/* ======================================================
              SELECTION CONTROLS
          ====================================================== */}

          <SelectionToolbar />

          <SelectionRail />
        </SectionDndProvider>
      </EditingProvider>
    </div>
  );
}

/* ============================================================
 * PRINT RESUME
 * ============================================================ */

/**
 * Prints only the currently rendered resume.
 *
 * We deliberately do NOT call window.print() on the live
 * application page.
 *
 * Instead:
 *
 * 1. Clone the actual rendered resume sheet.
 * 2. Put the clone into a temporary print-only container.
 * 3. Hide the entire application from the print media.
 * 4. Remove transforms used only for editor zoom.
 * 5. Print the complete cloned resume.
 * 6. Remove the temporary container.
 *
 * This means the dashboard/sidebar/editor UI never becomes
 * part of the printable document.
 */
async function printResume({
  root,
  documentSize,
  fullName,
}: {
  root:
    | HTMLDivElement
    | null;

  documentSize:
    | "A4"
    | "Letter";

  fullName: string;
}) {
  if (!root) {
    console.error(
      "ZenithAI: resume print root is unavailable.",
    );

    return;
  }

  /*
   * Prevent overlapping print operations.
   */

  if (
    document.querySelector(
      "[data-zenithai-print-root]",
    )
  ) {
    return;
  }

  /*
   * Make sure fonts are ready before cloning.
   */

  if (
    "fonts" in document
  ) {
    await document.fonts.ready;
  }

  /*
   * Wait for React/browser layout.
   */

  await waitForLayout();

  /*
   * Make sure all resume images have loaded.
   */

  await waitForImages(
    root,
  );

  /*
   * Wait one more time because image loading can change
   * the pagination/layout dimensions.
   */

  await waitForLayout();

  /*
   * ==========================================================
   * CREATE PRINT ROOT
   * ==========================================================
   */

  const printRoot =
    document.createElement(
      "div",
    );

  printRoot.setAttribute(
    "data-zenithai-print-root",
    "",
  );

  printRoot.setAttribute(
    "aria-hidden",
    "true",
  );

  /*
   * The print root is appended directly to body.
   *
   * It will be visible only during printing.
   */

  printRoot.style.position =
    "fixed";

  printRoot.style.left =
    "0";

  printRoot.style.top =
    "0";

  printRoot.style.width =
    "100%";

  printRoot.style.background =
    "#ffffff";

  printRoot.style.zIndex =
    "-1";

  /*
   * Clone ONLY the actual resume sheet.
   *
   * This is contentRef, not the whole ResumePreview.
   */

  const clone =
    root.cloneNode(
      true,
    ) as HTMLDivElement;

  clone.removeAttribute(
    "style",
  );

  /*
   * The original editor sheet uses CSS transform scaling
   * to fit the resume into the available editor width.
   *
   * That transform must NOT be used for PDF output.
   */

  clone.style.width =
    "100%";

  clone.style.height =
    "auto";

  clone.style.minHeight =
    "0";

  clone.style.transform =
    "none";

  clone.style.transformOrigin =
    "top left";

  clone.style.position =
    "relative";

  clone.style.overflow =
    "visible";

  clone.style.background =
    "#ffffff";

  /*
   * Find every resume page in the cloned document.
   */

  const pages =
    Array.from(
      clone.querySelectorAll(
        "[data-resume-print-page]",
      ),
    ) as HTMLElement[];

  /*
   * If the page marker is unavailable for some reason,
   * fall back to all direct child elements.
   */

  const printablePages =
    pages.length > 0
      ? pages
      : Array.from(
          clone.children,
        ).filter(
          (
            child,
          ): child is HTMLElement =>
            child instanceof
            HTMLElement,
        );

  /*
   * ==========================================================
   * NORMALIZE PRINT PAGES
   * ==========================================================
   */

  printablePages.forEach(
    (
      page,
      index,
    ) => {
      page.style.transform =
        "none";

      page.style.position =
        "relative";

      page.style.margin =
        "0";

      page.style.boxShadow =
        "none";

      page.style.outline =
        "none";

      page.style.width =
        "100%";

      page.style.breakInside =
        "avoid";

      page.style.pageBreakInside =
        "avoid";

      /*
       * Every page except the last must force a page break.
       */

      if (
        index <
        printablePages.length -
          1
      ) {
        page.style.breakAfter =
          "page";

        page.style.pageBreakAfter =
          "always";
      } else {
        page.style.breakAfter =
          "auto";

        page.style.pageBreakAfter =
          "auto";
      }
    },
  );

  /*
   * ==========================================================
   * ADD CLONE TO DOCUMENT
   * ==========================================================
   */

  printRoot.appendChild(
    clone,
  );

  document.body.appendChild(
    printRoot,
  );

  /*
   * Wait until the cloned DOM has been laid out.
   */

  await waitForLayout();

  /*
   * Fonts/images inside the clone must also be ready.
   */

  if (
    "fonts" in document
  ) {
    await document.fonts.ready;
  }

  await waitForImages(
    clone,
  );

  await waitForLayout();

  /*
   * ==========================================================
   * PRINT STYLES
   * ==========================================================
   *
   * These styles are temporary.
   *
   * We do NOT modify the application's global CSS.
   */

  const style =
    document.createElement(
      "style",
    );

  style.setAttribute(
    "data-zenithai-print-style",
    "",
  );

  const pageSize =
    documentSize ===
    "Letter"
      ? "Letter"
      : "A4";

  style.textContent = `
    @page {
      size: ${pageSize} portrait;
      margin: 0;
    }

    @media print {
      html,
      body {
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
      }

      body > *:not([data-zenithai-print-root]) {
        display: none !important;
      }

      [data-zenithai-print-root] {
        display: block !important;
        position: static !important;
        width: 100% !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        overflow: visible !important;
      }

      [data-zenithai-print-root] > * {
        display: block !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        overflow: visible !important;
        transform: none !important;
      }

      [data-zenithai-print-root]
        [data-resume-print-page] {
        position: relative !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        box-shadow: none !important;
        outline: none !important;
        transform: none !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      [data-zenithai-print-root]
        [data-resume-print-page]:not(:last-child) {
        break-after: page !important;
        page-break-after: always !important;
      }

      [data-zenithai-print-root] img {
        max-width: 100% !important;
      }

      [data-zenithai-print-root]
        [contenteditable="true"] {
        outline: none !important;
      }
    }
  `;

  document.head.appendChild(
    style,
  );

  /*
   * ==========================================================
   * FILENAME
   * ==========================================================
   */

  const previousTitle =
    document.title;

  document.title =
    `${buildResumeFilename(
      fullName,
    )}_Resume`;

  /*
   * ==========================================================
   * PRINT
   * ==========================================================
   */

  try {
    /*
     * Give the browser one final frame before opening
     * the native print dialog.
     */

    await waitForLayout();

    window.print();
  } finally {
    /*
     * IMPORTANT:
     *
     * The print dialog blocks JavaScript execution in most
     * browsers, so when execution resumes the print operation
     * has completed or been cancelled.
     */

    document.title =
      previousTitle;

    style.remove();

    printRoot.remove();
  }
}