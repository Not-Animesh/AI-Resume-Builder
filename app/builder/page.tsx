"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
  FilePlus2,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react";

import {
  readResumeLibrary,
  readResumeSnapshot,
  switchResume,
  updateResumeName,
  duplicateResume,
  deleteResume,
  type ResumeLibraryItem,
  type ResumeSnapshot,
} from "@/lib/store/resume-library";

import { CreateResumeDialog } from "@/components/builder/create-resume-dialog";

import {
  PaginatedResume,
} from "@/components/builder/preview/canvas/paginated-resume";

import {
  ResumeStoreProvider,
  createDetachedStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

/* ============================================================
 * EDITED TIME
 * ============================================================ */

function formatEditedTime(timestamp: number) {
  const diff = Date.now() - timestamp;

  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) {
    return "Edited just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `Edited ${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `Edited ${hours} hr ago`;
  }

  const days = Math.floor(hours / 24);

  return `Edited ${days} day${days === 1 ? "" : "s"} ago`;
}

/* ============================================================
 * BUILDER DASHBOARD
 * ============================================================ */

export default function BuilderPage() {
  const router = useRouter();

  const hasHydrated = useResumeStore(
    (state) => state._hasHydrated,
  );

  const [library, setLibrary] = useState(() =>
    readResumeLibrary(),
  );

  const [search, setSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);

  const [menuId, setMenuId] = useState<string | null>(
    null,
  );

  /* ==========================================================
   * REFRESH LIBRARY
   * ========================================================== */

  const refreshLibrary = () => {
    setLibrary(readResumeLibrary());
  };

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    refreshLibrary();
  }, [hasHydrated]);

  /* ==========================================================
   * REFRESH WHEN STORAGE CHANGES
   * ========================================================== */

  useEffect(() => {
    const handleStorage = () => {
      refreshLibrary();
    };

    window.addEventListener(
      "storage",
      handleStorage,
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage,
      );
    };
  }, []);

  /* ==========================================================
   * SEARCH
   * ========================================================== */

  const filteredResumes = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return library.items;
    }

    return library.items.filter((item) =>
      item.name
        .toLowerCase()
        .includes(query),
    );
  }, [library.items, search]);

  /* ==========================================================
   * OPEN SPECIFIC RESUME
   * ========================================================== */

  const openResume = (
    item: ResumeLibraryItem,
  ) => {
    const switched = switchResume(item.id);

    if (!switched) {
      refreshLibrary();
      return;
    }

    router.push(
      `/builder/editor?id=${encodeURIComponent(item.id)}`,
    );
  };

  /* ==========================================================
   * LOADING
   * ========================================================== */

  if (!hasHydrated) {
    return (
      <div className="flex h-full min-h-full w-full items-center justify-center bg-background">
        <div className="flex min-w-[300px] flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-2xl">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-muted border-t-primary" />

            <FilePlus2 className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-primary" />
          </div>

          <div className="w-full text-center">
            <h3 className="text-lg font-bold">
              Loading your workspace
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Preparing your resumes...
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================
   * PAGE
   * ========================================================== */

  return (
    <>
      <main className="min-h-full w-full bg-background text-foreground">
        <div className="px-4 py-7 sm:px-8 lg:px-10">

          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">
              My Resume
            </h1>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />

              Resume
            </button>
          </div>

          {/* ==================================================
              DIVIDER
          ================================================== */}

          <div className="mt-6 h-px w-full bg-border" />

          {/* ==================================================
              SEARCH
          ================================================== */}

          <div className="mt-5">
            <div className="relative w-full max-w-[400px]">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search your resume"
                className="h-11 w-full rounded-xl border border-border bg-muted/60 pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* ==================================================
              RESUME GRID

              EXACTLY 3 PER ROW
          ================================================== */}

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {/* ==================================================
                EXISTING RESUMES
            ================================================== */}

            {filteredResumes.map((item) => {
              const isActive =
                item.id ===
                library.activeResumeId;

              return (
                <article
                  key={item.id}
                  className="
                    group/card
                    relative
                    flex
                    aspect-square
                    min-w-0
                    flex-col
                    overflow-hidden
                    rounded-[24px]
                    bg-card
                    text-sm
                    text-card-foreground
                    shadow-sm
                    ring-1
                    ring-foreground/5
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:shadow-lg
                    dark:ring-foreground/10
                  "
                >
                  {/* ==========================================
                      PREVIEW
                  ========================================== */}

                  <button
                    type="button"
                    onClick={() => openResume(item)}
                    aria-label={`Open ${item.name}`}
                    className="
                      relative
                      min-h-0
                      flex-1
                      w-full
                      overflow-hidden
                      text-left
                      outline-none
                      focus-visible:ring-2
                      focus-visible:ring-ring
                      focus-visible:ring-inset
                    "
                  >
                    <div
                      className="
                        absolute
                        inset-0
                        overflow-hidden
                        border-b
                        border-border
                        bg-muted/40
                        bg-[radial-gradient(color-mix(in_oklab,var(--color-foreground)_7%,transparent)_1px,transparent_1px)]
                        bg-[length:0.625rem_0.625rem]
                      "
                    >
                      <ResumeMiniPreview
                        item={item}
                      />
                    </div>
                  </button>

                  {/* ==========================================
                      CARD FOOTER
                  ========================================== */}

                  <div
                    className="
                      flex
                      min-w-0
                      shrink-0
                      items-center
                      justify-between
                      gap-3
                      bg-card
                      px-5
                      py-4
                    "
                  >
                    <button
                      type="button"
                      onClick={() => openResume(item)}
                      className="min-w-0 flex-1 text-left outline-none"
                    >
                      <h2 className="truncate text-lg font-semibold">
                        {item.name}
                      </h2>

                      <p className="mt-1 whitespace-nowrap text-sm text-muted-foreground">
                        {formatEditedTime(
                          item.updatedAt,
                        )}
                      </p>
                    </button>

                    {/* ========================================
                        THREE DOT MENU
                    ======================================== */}

                    <div className="relative ml-2 shrink-0">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();

                          setMenuId((current) =>
                            current === item.id
                              ? null
                              : item.id,
                          );
                        }}
                        aria-label={`${item.name} options`}
                        aria-expanded={
                          menuId === item.id
                        }
                        className="
                          flex
                          h-8
                          w-8
                          items-center
                          justify-center
                          rounded-lg
                          text-muted-foreground
                          transition-colors
                          hover:bg-muted
                          hover:text-foreground
                          aria-expanded:bg-muted
                          aria-expanded:text-foreground
                        "
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>

                      {menuId === item.id && (
                        <div
                          className="
                            absolute
                            bottom-10
                            right-0
                            z-50
                            w-40
                            overflow-hidden
                            rounded-xl
                            border
                            border-border
                            bg-popover
                            p-1
                            text-popover-foreground
                            shadow-xl
                          "
                        >
                          {/* OPEN */}

                          <button
                            type="button"
                            className="
                              w-full
                              rounded-lg
                              px-3
                              py-2
                              text-left
                              text-sm
                              transition-colors
                              hover:bg-muted
                            "
                            onClick={() => {
                              setMenuId(null);
                              openResume(item);
                            }}
                          >
                            Open
                          </button>

                          {/* RENAME */}

                          <button
                            type="button"
                            className="
                              w-full
                              rounded-lg
                              px-3
                              py-2
                              text-left
                              text-sm
                              transition-colors
                              hover:bg-muted
                            "
                            onClick={() => {
                              setMenuId(null);

                              const newName =
                                window.prompt(
                                  "Rename resume",
                                  item.name,
                                );

                              if (
                                newName === null
                              ) {
                                return;
                              }

                              const trimmed =
                                newName.trim();

                              if (!trimmed) {
                                return;
                              }

                              if (
                                trimmed ===
                                item.name
                              ) {
                                return;
                              }

                              updateResumeName(
                                item.id,
                                trimmed,
                              );

                              refreshLibrary();
                            }}
                          >
                            Rename
                          </button>

                          {/* DUPLICATE */}

                          <button
                            type="button"
                            className="
                              w-full
                              rounded-lg
                              px-3
                              py-2
                              text-left
                              text-sm
                              transition-colors
                              hover:bg-muted
                            "
                            onClick={() => {
                              setMenuId(null);

                              duplicateResume(
                                item.id,
                              );

                              refreshLibrary();
                            }}
                          >
                            Duplicate
                          </button>

                          {/* DELETE */}

                          <button
                            type="button"
                            disabled={
                              library.items.length <= 1
                            }
                            className="
                              w-full
                              rounded-lg
                              px-3
                              py-2
                              text-left
                              text-sm
                              text-destructive
                              transition-colors
                              hover:bg-destructive/10
                              disabled:cursor-not-allowed
                              disabled:opacity-40
                            "
                            onClick={() => {
                              setMenuId(null);

                              if (
                                library.items.length <=
                                1
                              ) {
                                return;
                              }

                              const confirmed =
                                window.confirm(
                                  `Delete "${item.name}"?\n\nThis cannot be undone.`,
                                );

                              if (!confirmed) {
                                return;
                              }

                              deleteResume(
                                item.id,
                              );

                              refreshLibrary();
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ==========================================
                      ACTIVE RESUME INDICATOR
                  ========================================== */}

                  {isActive && (
                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />
                  )}
                </article>
              );
            })}

            {/* ==================================================
                NEW RESUME CARD
            ================================================== */}

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="
                group
                flex
                aspect-square
                min-w-0
                items-center
                justify-center
                overflow-hidden
                rounded-[24px]
                border
                border-dashed
                border-border
                bg-background
                transition-all
                duration-200
                hover:border-primary/60
                hover:bg-primary/3
              "
            >
              <div className="flex flex-col items-center justify-center gap-5 text-center">
                <div
                  className="
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-border
                    bg-card
                    transition-colors
                    group-hover:border-primary/50
                    group-hover:bg-primary/5
                  "
                >
                  <FilePlus2 className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                </div>

                <span className="text-lg font-medium text-muted-foreground transition-colors group-hover:text-primary">
                  New resume
                </span>
              </div>
            </button>
          </div>

          {/* ==================================================
              NO SEARCH RESULTS
          ================================================== */}

          {filteredResumes.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No resumes match your search.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* ======================================================
          CREATE RESUME DIALOG
      ====================================================== */}

      <CreateResumeDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}

/* ============================================================
 * RESUME MINI PREVIEW
 * ============================================================ */

function ResumeMiniPreview({
  item,
}: {
  item: ResumeLibraryItem;
}) {
  const snapshot =
    readResumeSnapshot(item.id);

  if (!snapshot) {
    return (
      <div
        className="
          absolute
          inset-x-3
          top-3
          bottom-0
          flex
          items-start
          justify-center
          overflow-hidden
          rounded-t-[4px]
          bg-white
          shadow-md
          ring-1
          ring-black/5
        "
      >
        <div className="pt-20 text-center text-sm text-gray-400">
          Resume preview unavailable
        </div>
      </div>
    );
  }

  return (
    <ResumeSnapshotPreview
      snapshot={snapshot}
    />
  );
}

/* ============================================================
 * SNAPSHOT PREVIEW
 * ============================================================ */

function ResumeSnapshotPreview({
  snapshot,
}: {
  snapshot: ResumeSnapshot;
}) {
  const previewStore = useMemo(
    () =>
      createDetachedStore({
        resumeData:
          snapshot.resumeData,
        settings:
          snapshot.settings,
        document:
          snapshot.document,
      }),
    [snapshot],
  );

  return (
    <ResumeStoreProvider
      store={previewStore}
    >
      <DashboardResumePaper />
    </ResumeStoreProvider>
  );
}

/* ============================================================
 * DASHBOARD RESUME PAPER
 *
 * This is the important visual part.
 *
 * The card is square.
 *
 * The resume:
 * - has only small top/side padding
 * - fills most of the available width
 * - is NOT scaled to fit the entire A4 page
 * - shows the upper portion of the resume
 * - gets naturally cropped at the bottom
 * ============================================================ */

function DashboardResumePaper() {
  const containerRef =
    useRef<HTMLDivElement>(null);

  const [scale, setScale] =
    useState(0.45);

  const paperWidth = 794;

  useEffect(() => {
    const element =
      containerRef.current;

    if (!element) {
      return;
    }

    const updateScale = () => {
      const availableWidth =
        element.clientWidth;

      if (!availableWidth) {
        return;
      }

      /*
       * The reference uses a smaller resume
       * inside the card.
       *
       * 0.90 keeps a small visual margin.
       */
      const nextScale =
        (availableWidth / paperWidth) * 0.90;

      setScale(nextScale);
    };

    updateScale();

    const observer =
      new ResizeObserver(updateScale);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="
        absolute
        inset-x-3
        top-3
        bottom-0
        overflow-hidden
      "
    >
      {/* ======================================================
          PAPER

          The paper itself stays at its native 794px width.
          CSS transform scales it visually.

          This is important because the resume's internal
          typography/layout is designed around the 794px paper.
      ====================================================== */}

      <div
        className="
          absolute
          left-1/2
          top-0
          origin-top
          overflow-hidden
          rounded-[2px]
          bg-white
          shadow-md
          ring-1
          ring-black/5
          transition-transform
          duration-300
          ease-out
          group-hover/card:-translate-y-1
          motion-reduce:transition-none
          motion-reduce:group-hover/card:translate-y-0
        "
        style={{
          width: `${paperWidth}px`,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin:
            "top center",
        }}
      >
        <PaginatedResume
          editable={false}
          pageWrapper={(
            page: ReactNode,
            index: number,
          ) => {
            /*
             * Only the first page is needed for
             * the dashboard thumbnail.
             */
            if (index > 0) {
              return null;
            }

            return (
              <div
                key={index}
                className="
                  relative
                  overflow-hidden
                  bg-white
                "
              >
                {page}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}