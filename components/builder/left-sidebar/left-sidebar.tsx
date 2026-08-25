"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Copy,
  FileText,
  LayoutTemplate,
  MoreVertical,
  Pencil,
  Plus,
  SquarePen,
  Trash2,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

import {
  resumeStore,
  useResumeStore,
  type ResumeState,
} from "@/lib/store/useResumeStore";

import {
  deleteResume,
  duplicateResume,
  ensureResumeLibrary,
  getActiveResumeId,
  readResumeLibrary,
  saveActiveResume,
  switchResume,
  updateResumeName,
  type ResumeLibraryItem,
  type ResumeSnapshot,
} from "@/lib/store/resume-library";

import {
  CreateResumeDialog,
} from "@/components/builder/create-resume-dialog";

interface LeftSidebarProps {
  open: boolean;
}

/* ============================================================
 * SNAPSHOT HELPERS
 * ============================================================ */

function createSnapshot(
  state: ResumeState,
): ResumeSnapshot {
  return {
    resumeData: state.resumeData,
    settings: state.settings,
    document: state.document,
  };
}

function serializeSnapshot(
  snapshot: ResumeSnapshot,
): string {
  try {
    return JSON.stringify(snapshot);
  } catch {
    return "";
  }
}

/* ============================================================
 * LAST EDITED
 * ============================================================ */

function formatLastEdited(
  timestamp: number,
): string {
  const diff = Math.max(
    0,
    Date.now() - timestamp,
  );

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) {
    return "Edited just now";
  }

  if (diff < hour) {
    return `Edited ${Math.floor(
      diff / minute,
    )}m ago`;
  }

  if (diff < day) {
    return `Edited ${Math.floor(
      diff / hour,
    )}h ago`;
  }

  if (diff < 7 * day) {
    return `Edited ${Math.floor(
      diff / day,
    )}d ago`;
  }

  return `Edited ${new Date(
    timestamp,
  ).toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
    },
  )}`;
}

/* ============================================================
 * LEFT SIDEBAR
 * ============================================================ */

export function LeftSidebar({
  open,
}: LeftSidebarProps) {
  const router = useRouter();

  const resumeData = useResumeStore(
    (state) => state.resumeData,
  );

  const hasHydrated = useResumeStore(
    (state) => state._hasHydrated,
  );

  const [
    resumes,
    setResumes,
  ] = useState<ResumeLibraryItem[]>(
    [],
  );

  const [
    activeResumeId,
    setActiveResumeId,
  ] = useState<string | null>(
    null,
  );

  const [
    createResumeOpen,
    setCreateResumeOpen,
  ] = useState(false);

  /*
   * ==========================================================
   * LAST SAVED SNAPSHOT
   *
   * Used to avoid unnecessary saves when switching resumes.
   * ==========================================================
   */

  const lastSavedRef = useRef<{
    resumeId: string;
    snapshot: string;
  } | null>(null);

  const saveTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  /* ============================================================
   * INITIALIZE / WATCH RESUME LIBRARY
   * ============================================================ */

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    ensureResumeLibrary(
  createSnapshot(
    resumeStore().getState(),
  ),
);

    const library =
      readResumeLibrary();

    setResumes(
      library.items,
    );

    setActiveResumeId(
      library.activeResumeId,
    );

    /*
     * Establish the current store as the
     * initial saved baseline.
     */
    const currentId =
      library.activeResumeId ??
      getActiveResumeId();

    if (currentId) {
      const state =
        resumeStore().getState();

      lastSavedRef.current = {
        resumeId: currentId,
        snapshot: serializeSnapshot(
          createSnapshot(state),
        ),
      };
    }

    /*
     * Listen to resume-store changes.
     *
     * This keeps:
     *
     * - resume content
     * - edited timestamp
     * - library state
     *
     * synchronized while editing.
     */
    const unsubscribe =
      resumeStore().subscribe(
        (state) => {
          const currentId =
            getActiveResumeId();

          if (
            !currentId ||
            !state._hasHydrated
          ) {
            return;
          }

          if (saveTimer.current) {
            clearTimeout(
              saveTimer.current,
            );
          }

          saveTimer.current =
            setTimeout(() => {
              const snapshot =
                createSnapshot(state);

              const serialized =
                serializeSnapshot(
                  snapshot,
                );

              /*
               * Avoid unnecessary library writes.
               */
              const previous =
                lastSavedRef.current;

              if (
                previous &&
                previous.resumeId ===
                  currentId &&
                previous.snapshot ===
                  serialized
              ) {
                return;
              }

              saveActiveResume(
                currentId,
                snapshot,
              );

              lastSavedRef.current = {
                resumeId: currentId,
                snapshot: serialized,
              };

              const next =
                readResumeLibrary();

              setResumes(
                next.items,
              );

              setActiveResumeId(
                next.activeResumeId,
              );
            }, 250);
        },
      );

    return () => {
      if (saveTimer.current) {
        clearTimeout(
          saveTimer.current,
        );

        saveTimer.current = null;
      }

      unsubscribe();
    };
  }, [hasHydrated]);

  /* ============================================================
   * REFRESH LIBRARY
   * ============================================================ */

  const refreshLibrary =
    useCallback(() => {
      const library =
        readResumeLibrary();

      setResumes(
        library.items,
      );

      setActiveResumeId(
        library.activeResumeId,
      );
    }, []);

  /* ============================================================
   * CREATE RESUME
   * ============================================================ */

  const handleOpenCreateResume =
    () => {
      setCreateResumeOpen(
        true,
      );
    };

  /* ============================================================
   * RESUME CREATED
   * ============================================================ */

  const handleCreateResumeDialogChange =
    (open: boolean) => {
      setCreateResumeOpen(
        open,
      );

      if (!open) {
        refreshLibrary();
      }
    };

  /* ============================================================
   * SWITCH RESUME
   * ============================================================ */

  const handleSwitchResume = (
    id: string,
  ) => {
    /*
     * IMPORTANT:
     *
     * Even if this resume is already active,
     * clicking it must open its editor.
     */
    if (
      id === activeResumeId
    ) {
      router.push(
        `/builder/editor?id=${encodeURIComponent(id)}`,
      );

      return;
    }

    /*
     * Cancel pending autosave.
     */
    if (saveTimer.current) {
      clearTimeout(
        saveTimer.current,
      );

      saveTimer.current = null;
    }

    /*
     * ========================================================
     * SAVE CURRENT RESUME BEFORE SWITCHING
     * ========================================================
     */

    const oldId =
      getActiveResumeId();

    const oldState =
      resumeStore().getState();

    if (oldId) {
      const oldSnapshot =
        createSnapshot(
          oldState,
        );

      const oldSerialized =
        serializeSnapshot(
          oldSnapshot,
        );

      const previous =
        lastSavedRef.current;

      const actuallyChanged =
        !previous ||
        previous.resumeId !==
          oldId ||
        previous.snapshot !==
          oldSerialized;

      if (actuallyChanged) {
        saveActiveResume(
          oldId,
          oldSnapshot,
        );
      }

      /*
       * Mark old resume as saved.
       */
      lastSavedRef.current = {
        resumeId: oldId,
        snapshot: oldSerialized,
      };
    }

    /*
     * ========================================================
     * LOAD SELECTED RESUME
     * ========================================================
     */

    const switched =
      switchResume(id);

    if (!switched) {
      refreshLibrary();
      return;
    }

    /*
     * Get the newly loaded state.
     */
    const newState =
      resumeStore().getState();

    /*
     * Loading a resume is not an edit.
     *
     * Establish it as the saved baseline.
     */
    lastSavedRef.current = {
      resumeId: id,
      snapshot: serializeSnapshot(
        createSnapshot(
          newState,
        ),
      ),
    };

    /*
     * Refresh sidebar state.
     */
    refreshLibrary();

    /*
     * ========================================================
     * THIS WAS THE MISSING PART
     *
     * Open the editor for the EXACT resume clicked.
     * ========================================================
     */

    router.push(
      `/builder/editor?id=${encodeURIComponent(id)}`,
    );
  };

  /* ============================================================
   * RENAME
   * ============================================================ */

  const handleRename = (
    resume: ResumeLibraryItem,
  ) => {
    const nextName =
      window.prompt(
        "Rename resume",
        resume.name,
      );

    if (
      nextName === null
    ) {
      return;
    }

    const trimmed =
      nextName.trim();

    if (!trimmed) {
      return;
    }

    if (
      trimmed === resume.name
    ) {
      return;
    }

    updateResumeName(
      resume.id,
      trimmed,
    );

    refreshLibrary();
  };

  /* ============================================================
   * DUPLICATE
   * ============================================================ */

  const handleDuplicate = (
    resume: ResumeLibraryItem,
  ) => {
    /*
     * Save current changes before duplication.
     */
    const currentId =
      getActiveResumeId();

    const current =
      resumeStore().getState();

    if (currentId) {
      const currentSnapshot =
        createSnapshot(
          current,
        );

      const previous =
        lastSavedRef.current;

      const serialized =
        serializeSnapshot(
          currentSnapshot,
        );

      if (
        !previous ||
        previous.resumeId !==
          currentId ||
        previous.snapshot !==
          serialized
      ) {
        saveActiveResume(
          currentId,
          currentSnapshot,
        );

        lastSavedRef.current = {
          resumeId: currentId,
          snapshot: serialized,
        };
      }
    }

    const duplicated =
      duplicateResume(
        resume.id,
        `${resume.name} Copy`,
      );

    if (!duplicated) {
      return;
    }

    refreshLibrary();

    /*
     * duplicateResume makes the
     * duplicated resume active.
     */
    const library =
      readResumeLibrary();

    const state =
      resumeStore().getState();

    if (
      library.activeResumeId
    ) {
      lastSavedRef.current = {
        resumeId:
          library.activeResumeId,
        snapshot:
          serializeSnapshot(
            createSnapshot(
              state,
            ),
          ),
      };
    }

    /*
     * Open the duplicated resume.
     */
    if (
      duplicated.id
    ) {
      router.push(
        `/builder/editor?id=${encodeURIComponent(
          duplicated.id,
        )}`,
      );
    }
  };

  /* ============================================================
   * DELETE
   * ============================================================ */

  const handleDelete = (
    resume: ResumeLibraryItem,
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${resume.name}"?\n\nThis cannot be undone.`,
      );

    if (!confirmed) {
      return;
    }

    /*
     * Save current changes before deleting.
     */
    const currentId =
      getActiveResumeId();

    const current =
      resumeStore().getState();

    if (currentId) {
      const snapshot =
        createSnapshot(
          current,
        );

      const previous =
        lastSavedRef.current;

      const serialized =
        serializeSnapshot(
          snapshot,
        );

      if (
        !previous ||
        previous.resumeId !==
          currentId ||
        previous.snapshot !==
          serialized
      ) {
        saveActiveResume(
          currentId,
          snapshot,
        );

        lastSavedRef.current = {
          resumeId: currentId,
          snapshot: serialized,
        };
      }
    }

    const deleted =
      deleteResume(
        resume.id,
      );

    if (!deleted) {
      window.alert(
        "You need to keep at least one resume.",
      );

      return;
    }

    /*
     * Get the replacement active resume.
     */
    const library =
      readResumeLibrary();

    if (
      library.activeResumeId &&
      library.activeResumeId !==
        currentId
    ) {
      switchResume(
        library.activeResumeId,
      );
    }

    const nextState =
      resumeStore().getState();

    if (
      library.activeResumeId
    ) {
      lastSavedRef.current = {
        resumeId:
          library.activeResumeId,
        snapshot:
          serializeSnapshot(
            createSnapshot(
              nextState,
            ),
          ),
      };
    } else {
      lastSavedRef.current =
        null;
    }

    refreshLibrary();

    /*
     * If the deleted resume was the one
     * currently open, navigate to the
     * replacement editor.
     */
    if (
      resume.id === currentId &&
      library.activeResumeId
    ) {
      router.push(
        `/builder/editor?id=${encodeURIComponent(
          library.activeResumeId,
        )}`,
      );
    }
  };

  /* ============================================================
   * CURRENT NAME
   * ============================================================ */

  const currentName =
    resumeData.personalInfo.fullName?.trim() ||
    "My Resume";

  /* ============================================================
   * RENDER
   * ============================================================ */

  return (
    <>
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col border-r border-border bg-background transition-[width] duration-300 ease-out",
          open
            ? "w-64"
            : "w-0 overflow-hidden border-r-0",
        )}
      >
        <div className="flex h-full w-64 flex-col">
          <div className="flex-1 overflow-y-auto px-3 py-5">

            {/* ==================================================
                PLATFORM
            ================================================== */}

            <section>
              <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Platform
              </p>

              <nav className="space-y-1">
                <Link
                  href="/builder"
                  className="flex h-9 items-center gap-3 rounded-lg bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <SquarePen className="h-4 w-4 shrink-0" />

                  <span>
                    Dashboard
                  </span>
                </Link>

                <Link
                  href="/builder/template"
                  className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <LayoutTemplate className="h-4 w-4 shrink-0" />

                  <span>
                    Browse Template
                  </span>
                </Link>
              </nav>
            </section>

            {/* ==================================================
                MY RESUME
            ================================================== */}

            <section className="mt-8">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  My Resume
                </p>

                <button
                  type="button"
                  title="Create new resume"
                  aria-label="Create new resume"
                  onClick={
                    handleOpenCreateResume
                  }
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* ==================================================
                  RESUME LIST
              ================================================== */}

              <div className="space-y-1">
                {resumes.map(
                  (resume) => {
                    const isActive =
                      resume.id ===
                      activeResumeId;

                    return (
                      <div
                        key={resume.id}
                        className={cn(
                          "flex w-full items-center rounded-lg transition-colors",
                          isActive
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {/* Resume button */}

                        <button
                          type="button"
                          onClick={() =>
                            handleSwitchResume(
                              resume.id,
                            )
                          }
                          className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left"
                        >
                          <FileText
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground",
                            )}
                          />

                          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                              {resume.name ||
                                currentName}
                            </span>

                            <span className="shrink-0 whitespace-nowrap text-[10px] text-muted-foreground">
                              {formatLastEdited(
                                resume.updatedAt,
                              )}
                            </span>
                          </div>
                        </button>

                        {/* =================================================
                            THREE DOTS
                            ALWAYS VISIBLE
                        ================================================= */}

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            asChild
                          >
                            <button
                              type="button"
                              title="Resume options"
                              aria-label={`Options for ${resume.name}`}
                              onClick={(
                                event,
                              ) => {
                                event.stopPropagation();
                              }}
                              className="mr-1.5 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            align="end"
                            sideOffset={6}
                            className="w-44"
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleRename(
                                  resume,
                                )
                              }
                            >
                              <Pencil className="h-4 w-4" />

                              Rename
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleDuplicate(
                                  resume,
                                )
                              }
                            >
                              <Copy className="h-4 w-4" />

                              Duplicate
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() =>
                                handleDelete(
                                  resume,
                                )
                              }
                            >
                              <Trash2 className="h-4 w-4" />

                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    );
                  },
                )}
              </div>

              {/* ==================================================
                  EMPTY STATE
              ================================================== */}

              {resumes.length ===
                0 && (
                <div className="rounded-lg border border-dashed border-border px-3 py-5 text-center">
                  <FileText className="mx-auto h-5 w-5 text-muted-foreground/60" />

                  <p className="mt-2 text-xs text-muted-foreground">
                    No resumes yet
                  </p>

                  <button
                    type="button"
                    onClick={
                      handleOpenCreateResume
                    }
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Plus className="h-3 w-3" />

                    Create resume
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </aside>

      {/* ======================================================
          CREATE RESUME DIALOG
      ====================================================== */}

      <CreateResumeDialog
        open={createResumeOpen}
        onOpenChange={
          handleCreateResumeDialogChange
        }
      />
    </>
  );
}