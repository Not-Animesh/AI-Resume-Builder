"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Copy,
  EllipsisVertical,
  FileText,
  LayoutTemplate,
  Pencil,
  Plus,
  SquarePen,
  Trash2,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  resumeStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

import {
  createResumeFromCurrent,
  deleteResume,
  duplicateResume,
  ensureResumeLibrary,
  getActiveResumeId,
  readResumeLibrary,
  saveActiveResume,
  switchResume,
  updateResumeName,
  type ResumeLibraryItem,
} from "@/lib/store/resume-library";

interface LeftSidebarProps {
  open: boolean;
}

function formatLastEdited(timestamp: number) {
  const diff = Math.max(0, Date.now() - timestamp);

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) {
    return "Edited just now";
  }

  if (diff < hour) {
    const value = Math.floor(diff / minute);
    return `Edited ${value}m ago`;
  }

  if (diff < day) {
    const value = Math.floor(diff / hour);
    return `Edited ${value}h ago`;
  }

  if (diff < 7 * day) {
    const value = Math.floor(diff / day);
    return `Edited ${value}d ago`;
  }

  return `Edited ${new Date(timestamp).toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
    },
  )}`;
}

export function LeftSidebar({
  open,
}: LeftSidebarProps) {
  const hasHydrated = useResumeStore(
    (state) => state._hasHydrated,
  );

  const [resumes, setResumes] = useState<
    ResumeLibraryItem[]
  >([]);

  const [activeResumeId, setActiveResumeId] =
    useState<string | null>(null);

  /*
   * Load the resume library and keep it
   * synchronized with the current resume.
   */
  useEffect(() => {
    if (!hasHydrated) return;

    const current = resumeStore().getState();

    const library = ensureResumeLibrary({
      resumeData: current.resumeData,
      settings: current.settings,
      document: current.document,
    });

    setResumes(library.items);
    setActiveResumeId(library.activeResumeId);

    const activeId = library.activeResumeId;

    if (activeId) {
      saveActiveResume(activeId, {
        resumeData: current.resumeData,
        settings: current.settings,
        document: current.document,
      });
    }

    let saveTimer:
      | ReturnType<typeof setTimeout>
      | null = null;

    const unsubscribe = resumeStore().subscribe(
      (state) => {
        const currentId = getActiveResumeId();

        if (
          !currentId ||
          !state._hasHydrated
        ) {
          return;
        }

        if (saveTimer) {
          clearTimeout(saveTimer);
        }

        saveTimer = setTimeout(() => {
          saveActiveResume(currentId, {
            resumeData: state.resumeData,
            settings: state.settings,
            document: state.document,
          });

          const next = readResumeLibrary();

          setResumes(next.items);
          setActiveResumeId(
            next.activeResumeId,
          );
        }, 250);
      },
    );

    return () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
      }

      unsubscribe();
    };
  }, [hasHydrated]);

  /*
   * Create a new resume.
   */
  const handleCreateResume = () => {
    const state = resumeStore().getState();

    const item = createResumeFromCurrent(state);

    const library = readResumeLibrary();

    setResumes(library.items);
    setActiveResumeId(item.id);
  };

  /*
   * Switch to another resume.
   */
  const handleSwitchResume = (id: string) => {
    if (id === activeResumeId) {
      return;
    }

    const currentId = getActiveResumeId();
    const current = resumeStore().getState();

    /*
     * Save the current resume before switching.
     */
    if (currentId) {
      saveActiveResume(currentId, {
        resumeData: current.resumeData,
        settings: current.settings,
        document: current.document,
      });
    }

    if (!switchResume(id)) {
      return;
    }

    const library = readResumeLibrary();

    setResumes(library.items);
    setActiveResumeId(id);
  };

  /*
   * Rename resume.
   */
  const handleRename = (
    resume: ResumeLibraryItem,
  ) => {
    const nextName = window.prompt(
      "Rename resume",
      resume.name,
    );

    if (nextName === null) {
      return;
    }

    const trimmed = nextName.trim();

    if (!trimmed) {
      return;
    }

    updateResumeName(resume.id, trimmed);

    const library = readResumeLibrary();

    setResumes(library.items);
  };

  /*
   * Duplicate resume.
   */
  const handleDuplicate = (
    resume: ResumeLibraryItem,
  ) => {
    const currentId = getActiveResumeId();

    /*
     * Save the active editor state before
     * duplicating it.
     */
    if (currentId === resume.id) {
      const current = resumeStore().getState();

      saveActiveResume(currentId, {
        resumeData: current.resumeData,
        settings: current.settings,
        document: current.document,
      });
    }

    const item = duplicateResume(resume.id);

    if (!item) {
      return;
    }

    const library = readResumeLibrary();

    setResumes(library.items);
    setActiveResumeId(item.id);
  };

  /*
   * Delete resume.
   */
  const handleDelete = (
    resume: ResumeLibraryItem,
  ) => {
    const library = readResumeLibrary();

    /*
     * Always keep at least one resume.
     */
    if (library.items.length <= 1) {
      window.alert(
        "You need to keep at least one resume.",
      );

      return;
    }

    const confirmed = window.confirm(
      `Delete "${resume.name}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    /*
     * Save the active resume before deleting it.
     */
    if (resume.id === activeResumeId) {
      const current = resumeStore().getState();

      saveActiveResume(resume.id, {
        resumeData: current.resumeData,
        settings: current.settings,
        document: current.document,
      });
    }

    const result = deleteResume(resume.id);

    if (!result) {
      return;
    }

    /*
     * If the active resume was deleted,
     * switch to the next available resume.
     */
    if (result.nextActiveId) {
      switchResume(result.nextActiveId);
    }

    const next = readResumeLibrary();

    setResumes(next.items);
    setActiveResumeId(next.activeResumeId);
  };

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-border bg-background transition-[width] duration-300 ease-out",
        open
          ? "w-64"
          : "w-0 overflow-hidden border-r-0",
      )}
    >
      <div className="flex h-full w-64 flex-col">
        {/* ================================================= */}
        {/* NAVIGATION */}
        {/* ================================================= */}

        <div className="flex-1 overflow-y-auto px-3 py-5">
          {/* ================================================= */}
          {/* PLATFORM */}
          {/* ================================================= */}

          <section>
            <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Platform
            </p>

            <nav className="space-y-1">
              <Link
                href="/builder"
                className="flex h-9 items-center gap-3 rounded-xl bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <SquarePen className="h-4 w-4 shrink-0" />

                <span className="truncate">
                  Dashboard
                </span>
              </Link>

              <Link
                href="/builder/template"
                className="flex h-9 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LayoutTemplate className="h-4 w-4 shrink-0" />

                <span className="truncate">
                  Browse Template
                </span>
              </Link>
            </nav>
          </section>

          {/* ================================================= */}
          {/* MY RESUME */}
          {/* ================================================= */}

          <section
            id="tour-sidebar-resumes"
            className="relative mt-8 flex w-full min-w-0 flex-col"
          >
            {/* Section heading */}
            <div className="flex h-8 shrink-0 items-center rounded-xl px-3 text-xs font-medium text-muted-foreground">
              <span>My Resume</span>

              <button
                type="button"
                title="Create Resume"
                aria-label="Create Resume"
                onClick={handleCreateResume}
                className="ml-auto inline-flex size-6 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-all hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="size-3" />
              </button>
            </div>

            {/* ================================================= */}
            {/* RESUME LIST */}
            {/* ================================================= */}

            <ul className="flex w-full min-w-0 flex-col gap-0.5">
              {resumes.map((resume) => {
                const isActive =
                  resume.id === activeResumeId;

                return (
                  <li
                    key={resume.id}
                    className="group/menu-item relative"
                  >
                    {/* Resume row */}
                    <button
                      type="button"
                      onClick={() =>
                        handleSwitchResume(
                          resume.id,
                        )
                      }
                      data-active={
                        isActive
                          ? ""
                          : undefined
                      }
                      className={cn(
                        "peer/menu-button group/menu-button flex h-9 w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl px-3 py-2 pr-8 text-left text-sm whitespace-nowrap outline-none transition-colors",
                        "focus-visible:ring-2 focus-visible:ring-ring",
                        "hover:bg-muted hover:text-foreground",
                        isActive &&
                          "bg-muted font-medium text-foreground",
                      )}
                    >
                      {/* File icon */}
                      <FileText
                        className={cn(
                          "size-4 shrink-0",
                          isActive
                            ? "text-primary"
                            : "text-muted-foreground",
                        )}
                      />

                      {/* Resume name */}
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {resume.name}
                      </span>

                      {/* Last edited */}
                      <span className="shrink-0 whitespace-nowrap text-[10px] font-normal text-muted-foreground">
                        {formatLastEdited(
                          resume.updatedAt,
                        )}
                      </span>
                    </button>

                    {/* ================================================= */}
                    {/* THREE DOT MENU */}
                    {/* ================================================= */}

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        asChild
                      >
                        <button
                          type="button"
                          aria-label={`Options for ${resume.name}`}
                          title="Resume options"
                          className={cn(
                            "absolute right-1.5 top-2 z-10 flex size-5 items-center justify-center rounded-lg p-0 text-muted-foreground opacity-0 outline-none transition-opacity",
                            "group-hover/menu-item:opacity-100",
                            "focus-visible:opacity-100",
                            "hover:bg-background hover:text-foreground",
                            "focus-visible:ring-2 focus-visible:ring-ring",
                            isActive &&
                              "opacity-100",
                          )}
                        >
                          <EllipsisVertical className="size-3.5" />
                        </button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent
                        align="end"
                        side="right"
                        className="w-44"
                      >
                        {/* Rename */}
                        <DropdownMenuItem
                          onClick={() =>
                            handleRename(
                              resume,
                            )
                          }
                        >
                          <Pencil className="size-4" />
                          Rename
                        </DropdownMenuItem>

                        {/* Duplicate */}
                        <DropdownMenuItem
                          onClick={() =>
                            handleDuplicate(
                              resume,
                            )
                          }
                        >
                          <Copy className="size-4" />
                          Duplicate
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {/* Delete */}
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() =>
                            handleDelete(
                              resume,
                            )
                          }
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>

            {/* ================================================= */}
            {/* EMPTY STATE */}
            {/* ================================================= */}

            {resumes.length === 0 && (
              <div className="mx-2 mt-1 rounded-xl border border-dashed border-border px-3 py-5 text-center">
                <FileText className="mx-auto size-5 text-muted-foreground/60" />

                <p className="mt-2 text-xs text-muted-foreground">
                  No resumes yet
                </p>

                <button
                  type="button"
                  onClick={handleCreateResume}
                  className="mt-2 text-xs font-medium text-primary hover:underline"
                >
                  Create one
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </aside>
  );
}