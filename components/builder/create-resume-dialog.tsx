"use client";

import {
  ChangeEvent,
  KeyboardEvent,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  Check,
  FilePlus2,
  Plus,
  Upload,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { TemplateGalleryPreview } from "@/components/builder/preview/template-gallery-preview";

import {
  DEFAULT_THEME,
} from "@/lib/schema/defaults";

import {
  PRESET_IDS,
  buildPreset,
} from "@/lib/schema/presets";

import {
  createResumeFromCurrent,
  saveActiveResume,
} from "@/lib/store/resume-library";

import {
  resumeStore,
} from "@/lib/store/useResumeStore";

interface CreateResumeDialogProps {
  open: boolean;

  onOpenChange: (
    open: boolean,
  ) => void;
}

type StartMode =
  | "sample"
  | "blank"
  | "import";

const START_OPTIONS: {
  id: StartMode;
  label: string;
}[] = [
  {
    id: "sample",
    label: "Sample",
  },
  {
    id: "blank",
    label: "Blank",
  },
  {
    id: "import",
    label: "Import a file",
  },
];

export function CreateResumeDialog({
  open,
  onOpenChange,
}: CreateResumeDialogProps) {
  const router = useRouter();

  const [resumeName, setResumeName] =
    useState("My Resume");

  const [startMode, setStartMode] =
    useState<StartMode>("sample");

  const [selectedPreset, setSelectedPreset] =
    useState<string>(
      PRESET_IDS[0] ?? "classic",
    );

  const [importFile, setImportFile] =
    useState<File | null>(null);

  const [isCreating, setIsCreating] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  /*
   * ==========================================================
   * PRESETS
   * ==========================================================
   */

  const presets = PRESET_IDS.map(
    (id) =>
      buildPreset(
        id,
        DEFAULT_THEME.colors.accent,
      ),
  );

  /*
   * ==========================================================
   * RESET DIALOG STATE WHEN OPENED
   * ==========================================================
   */

  useEffect(() => {
    if (!open) {
      return;
    }

    setResumeName("My Resume");

    setStartMode("sample");

    setSelectedPreset(
      PRESET_IDS[0] ?? "classic",
    );

    setImportFile(null);

    setError(null);

    setIsCreating(false);
  }, [open]);

  /*
   * ==========================================================
   * ESCAPE KEY
   * ==========================================================
   */

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (
      event: globalThis.KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        if (!isCreating) {
          onOpenChange(false);
        }
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [
    open,
    isCreating,
    onOpenChange,
  ]);

  /*
   * ==========================================================
   * CLOSED
   * ==========================================================
   */

  if (!open) {
    return null;
  }

  /*
   * ==========================================================
   * FILE CHANGE
   * ==========================================================
   */

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0] ?? null;

    setImportFile(file);
    setError(null);
  };

  /*
   * ==========================================================
   * TEMPLATE SELECT
   * ==========================================================
   */

  const handleTemplateSelect = (
    presetId: string,
  ) => {
    if (isCreating) {
      return;
    }

    setSelectedPreset(presetId);
    setError(null);
  };

  const handleTemplateKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    presetId: string,
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();

      handleTemplateSelect(
        presetId,
      );
    }
  };

  /*
   * ==========================================================
   * CREATE
   * ==========================================================
   *
   * IMPORTANT:
   *
   * createResumeFromCurrent() now creates the NEW resume
   * using a detached store.
   *
   * It does NOT reset the currently opened resume.
   * ==========================================================
   */

  const handleCreate = async () => {
    const trimmedName =
      resumeName.trim();

    /*
     * --------------------------------------------------------
     * VALIDATE NAME
     * --------------------------------------------------------
     */

    if (!trimmedName) {
      setError(
        "Please enter a name for your resume.",
      );

      return;
    }

    /*
     * --------------------------------------------------------
     * VALIDATE IMPORT
     * --------------------------------------------------------
     */

    if (
      startMode === "import" &&
      !importFile
    ) {
      setError(
        "Please choose a file to import.",
      );

      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      /*
       * ======================================================
       * IMPORT
       * ======================================================
       */

      if (
        startMode === "import" &&
        importFile
      ) {
        /*
         * Only ZenithAI JSON is supported.
         */

        if (
          !importFile.name
            .toLowerCase()
            .endsWith(".json")
        ) {
          setError(
            "For now, import supports ZenithAI JSON resume files.",
          );

          setIsCreating(false);

          return;
        }

        /*
         * Read file.
         */

        const text =
          await importFile.text();

        /*
         * Parse JSON.
         */

        let parsed: any;

        try {
          parsed = JSON.parse(text);
        } catch {
          throw new Error(
            "INVALID_IMPORT",
          );
        }

        /*
         * Validate snapshot shape.
         */

        if (
          !parsed?.resumeData ||
          !parsed?.settings ||
          !parsed?.document
        ) {
          throw new Error(
            "INVALID_IMPORT",
          );
        }

        /*
         * Get the CURRENT editor state.
         *
         * This is only used as the source required by
         * createResumeFromCurrent().
         *
         * The function itself will construct the new
         * resume in a detached store.
         */

        const current =
          resumeStore().getState();

        /*
         * Create a NEW resume.
         *
         * This will:
         *
         * 1. Save the current resume.
         * 2. Create a new detached resume.
         * 3. Save it under a new ID.
         * 4. Make the new resume active.
         *
         * It does NOT reset the old resume.
         */

        const created =
          createResumeFromCurrent(
            current,
            {
              name: trimmedName,

              startFrom: "blank",

              presetId:
                selectedPreset,
            },
          );

        /*
         * ------------------------------------------------------
         * Replace ONLY the new resume with imported data.
         * ------------------------------------------------------
         */

        const importedSnapshot = {
          resumeData:
            parsed.resumeData,

          settings:
            parsed.settings,

          document:
            parsed.document,
        };

        /*
         * Load imported state into editor.
         */

        resumeStore().setState(
          importedSnapshot,
        );

        /*
         * Clear undo history.
         */

        resumeStore()
          .temporal
          .getState()
          .clear();

        /*
         * Persist imported snapshot under ONLY
         * the newly-created resume ID.
         */

        saveActiveResume(
          created.id,
          importedSnapshot,
        );

        /*
         * Close dialog.
         */

        onOpenChange(false);

        /*
         * Open the newly imported resume.
         */

        router.push(
          `/builder/editor?id=${encodeURIComponent(
            created.id,
          )}`,
        );

        return;
      }

      /*
       * ======================================================
       * NORMAL SAMPLE / BLANK CREATION
       * ======================================================
       */

      const current =
        resumeStore().getState();

      /*
       * Create the new resume.
       *
       * IMPORTANT:
       *
       * The current resume is NOT reset.
       */

      const created =
        createResumeFromCurrent(
          current,
          {
            name: trimmedName,

            startFrom:
              startMode === "blank"
                ? "blank"
                : "sample",

            presetId:
              selectedPreset,
          },
        );

      /*
       * Close dialog.
       */

      onOpenChange(false);

      /*
       * Open new resume.
       */

      router.push(
        `/builder/editor?id=${encodeURIComponent(
          created.id,
        )}`,
      );
    } catch (err) {
      console.error(
        "Failed to create resume:",
        err,
      );

      /*
       * Invalid import.
       */

      if (
        err instanceof Error &&
        err.message ===
          "INVALID_IMPORT"
      ) {
        setError(
          "The selected JSON file is not a valid ZenithAI resume.",
        );
      } else {
        setError(
          "Something went wrong while creating the resume.",
        );
      }

      setIsCreating(false);
    }
  };

  /*
   * ==========================================================
   * UI
   * ==========================================================
   */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-resume-title"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          if (!isCreating) {
            onOpenChange(false);
          }
        }
      }}
    >
      <div
        className="relative flex max-h-[calc(100vh-32px)] w-full max-w-[600px] flex-col overflow-hidden rounded-[22px] border border-border bg-background shadow-2xl"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="shrink-0 border-b border-border px-6 pb-5 pt-6">
          <button
            type="button"
            onClick={() =>
              onOpenChange(false)
            }
            disabled={isCreating}
            aria-label="Close"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-5" />
          </button>

          <h2
            id="create-resume-title"
            className="pr-12 text-xl font-semibold tracking-tight"
          >
            Create a new resume
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Name it, choose where to start,
            and pick a template.
          </p>
        </div>

        {/* ====================================================
            BODY
        ==================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {/* ==================================================
              RESUME NAME
          ================================================== */}

          <div>
            <label
              htmlFor="new-resume-name"
              className="text-sm font-semibold"
            >
              Resume name
            </label>

            <div className="relative mt-2">
              <FilePlus2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="new-resume-name"
                value={resumeName}
                onChange={(event) =>
                  setResumeName(
                    event.target.value,
                  )
                }
                autoFocus
                disabled={isCreating}
                className="h-10 w-full rounded-xl border border-border bg-muted/70 pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
                placeholder="Software Engineer"
              />
            </div>
          </div>

          {/* ==================================================
              START MODE
          ================================================== */}

          <div className="mt-6">
            <p className="text-sm font-semibold">
              Start from
            </p>

            <div className="mt-2 grid grid-cols-3 rounded-xl border border-border bg-muted/50 p-0.5">
              {START_OPTIONS.map(
                (option) => {
                  const active =
                    startMode ===
                    option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isCreating}
                      onClick={() => {
                        setStartMode(
                          option.id,
                        );

                        setError(null);
                      }}
                      className={cn(
                        "h-9 rounded-[10px] px-2 text-xs font-medium transition-all sm:text-sm",
                        active
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground",
                        "disabled:pointer-events-none disabled:opacity-50",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                },
              )}
            </div>

            {/* ==================================================
                IMPORT FILE
            ================================================== */}

            {startMode ===
              "import" && (
              <div className="mt-3 rounded-xl border border-dashed border-border bg-muted/30 p-4">
                <label className="flex cursor-pointer items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Upload className="size-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      Choose a ZenithAI JSON file
                    </p>

                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {importFile
                        ? importFile.name
                        : "JSON resume snapshot"}
                    </p>
                  </div>

                  <span className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium">
                    Browse
                  </span>

                  <input
                    type="file"
                    accept=".json,application/json"
                    className="sr-only"
                    disabled={isCreating}
                    onChange={
                      handleFileChange
                    }
                  />
                </label>
              </div>
            )}
          </div>

          {/* ==================================================
              TEMPLATE
          ================================================== */}

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">
                Template
              </p>

              <p className="text-xs text-muted-foreground">
                {presets.length} available
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {presets.map(
                (preset) => {
                  const selected =
                    selectedPreset ===
                    preset.id;

                  return (
                    <div
                      key={preset.id}
                      role="button"
                      tabIndex={
                        isCreating
                          ? -1
                          : 0
                      }
                      aria-label={`Select ${preset.name} template`}
                      aria-pressed={
                        selected
                      }
                      onClick={() =>
                        handleTemplateSelect(
                          preset.id,
                        )
                      }
                      onKeyDown={(
                        event,
                      ) =>
                        handleTemplateKeyDown(
                          event,
                          preset.id,
                        )
                      }
                      className={cn(
                        "group relative cursor-pointer overflow-hidden rounded-xl border text-left outline-none transition-all select-none",
                        "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        selected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/30",
                        isCreating &&
                          "pointer-events-none opacity-50",
                      )}
                    >
                      <div
                        className={cn(
                          "relative h-[100px] overflow-hidden bg-muted/30 p-1.5",
                          selected &&
                            "bg-primary/[0.03]",
                        )}
                      >
                        <div className="pointer-events-none relative h-[205px] w-full overflow-hidden rounded-[4px] bg-white shadow-sm">
                          <TemplateGalleryPreview
                            preset={
                              preset
                            }
                          />
                        </div>

                        {selected && (
                          <span className="pointer-events-none absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                            <Check className="size-3.5" />
                          </span>
                        )}
                      </div>

                      <div
                        className={cn(
                          "border-t px-3 py-2 text-sm font-semibold",
                          selected
                            ? "border-primary/20 text-primary"
                            : "border-border text-foreground",
                        )}
                      >
                        {preset.name}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </div>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={() =>
              onOpenChange(false)
            }
            disabled={isCreating}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-4" />
            Cancel
          </button>

          <button
            type="button"
            onClick={handleCreate}
            disabled={isCreating}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md disabled:pointer-events-none disabled:opacity-60"
          >
            <Plus className="size-4" />

            {isCreating
              ? "Creating..."
              : "Create resume"}
          </button>
        </div>
      </div>
    </div>
  );
}