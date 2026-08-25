"use client";

import {
  resumeStore,
  type ResumeState,
} from "./useResumeStore";

const LIBRARY_KEY =
  "zenithai-resume-library";

const SNAPSHOT_PREFIX =
  "zenithai-resume-snapshot:";

const LIBRARY_VERSION = 2;

/* ============================================================
 * TYPES
 * ============================================================ */

export interface ResumeLibraryItem {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

interface StoredLibrary {
  version: number;
  activeResumeId: string | null;
  items: ResumeLibraryItem[];
}

export type ResumeSnapshot = Pick<
  ResumeState,
  "resumeData" | "settings" | "document"
>;

export type CreateResumeStartMode =
  | "sample"
  | "blank";

export interface CreateResumeOptions {
  name?: string;
  startFrom?: CreateResumeStartMode;
  presetId?: string;
}

/* ============================================================
 * HELPERS
 * ============================================================ */

const emptyLibrary = (): StoredLibrary => ({
  version: LIBRARY_VERSION,
  activeResumeId: null,
  items: [],
});

function isBrowser() {
  return typeof window !== "undefined";
}

function createId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

/* ============================================================
 * LIBRARY STORAGE
 * ============================================================ */

export function readResumeLibrary(): StoredLibrary {
  if (!isBrowser()) {
    return emptyLibrary();
  }

  try {
    const raw =
      window.localStorage.getItem(
        LIBRARY_KEY,
      );

    if (!raw) {
      return emptyLibrary();
    }

    const parsed = JSON.parse(
      raw,
    ) as Partial<StoredLibrary>;

    const items = Array.isArray(
      parsed.items,
    )
      ? parsed.items.filter(
          (
            item,
          ): item is ResumeLibraryItem =>
            Boolean(
              item &&
                typeof item.id ===
                  "string",
            ),
        )
      : [];

    const activeResumeId =
      parsed.activeResumeId &&
      items.some(
        (item) =>
          item.id ===
          parsed.activeResumeId,
      )
        ? parsed.activeResumeId
        : items[0]?.id ?? null;

    return {
      version: LIBRARY_VERSION,
      activeResumeId,
      items,
    };
  } catch {
    return emptyLibrary();
  }
}

function writeLibrary(
  library: StoredLibrary,
) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(
    LIBRARY_KEY,
    JSON.stringify({
      ...library,
      version: LIBRARY_VERSION,
    }),
  );
}

/* ============================================================
 * SNAPSHOTS
 * ============================================================ */

export function readResumeSnapshot(
  id: string,
): ResumeSnapshot | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw =
      window.localStorage.getItem(
        `${SNAPSHOT_PREFIX}${id}`,
      );

    if (!raw) {
      return null;
    }

    const parsed =
      JSON.parse(raw) as ResumeSnapshot;

    if (
      !parsed?.resumeData ||
      !parsed?.settings ||
      !parsed?.document
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeResumeSnapshot(
  id: string,
  snapshot: ResumeSnapshot,
) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(
    `${SNAPSHOT_PREFIX}${id}`,
    JSON.stringify(snapshot),
  );
}

export function removeResumeSnapshot(
  id: string,
) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(
    `${SNAPSHOT_PREFIX}${id}`,
  );
}

/* ============================================================
 * SAVE ACTIVE RESUME
 *
 * IMPORTANT:
 * updatedAt changes ONLY when the snapshot actually changes.
 * ============================================================ */

export function saveActiveResume(
  id: string,
  state: ResumeSnapshot,
) {
  if (!isBrowser()) {
    return false;
  }

  const library =
    readResumeLibrary();

  const existing =
    library.items.find(
      (item) => item.id === id,
    );

  const previous =
    readResumeSnapshot(id);

  const previousJson = previous
    ? JSON.stringify(previous)
    : null;

  const currentJson =
    JSON.stringify(state);

  const changed =
    previousJson !== currentJson;

  /*
   * Nothing changed.
   *
   * Do not change updatedAt.
   */
  if (existing && !changed) {
    return false;
  }

  writeResumeSnapshot(
    id,
    state,
  );

  const now = Date.now();

  if (existing) {
    library.items =
      library.items.map(
        (item) =>
          item.id === id
            ? {
                ...item,
                updatedAt: now,
              }
            : item,
      );
  } else {
    library.items = [
      ...library.items,
      {
        id,
        name:
          state.resumeData.personalInfo.fullName?.trim() ||
          "My Resume",
        createdAt: now,
        updatedAt: now,
      },
    ];
  }

  library.activeResumeId = id;

  writeLibrary(library);

  return true;
}

/* ============================================================
 * RESUME NAME
 * ============================================================ */

export function updateResumeName(
  id: string,
  name: string,
) {
  if (!isBrowser()) {
    return;
  }

  const library =
    readResumeLibrary();

  const cleanName =
    name.trim() || "My Resume";

  library.items =
    library.items.map(
      (item) =>
        item.id === id
          ? {
              ...item,
              name: cleanName,
              updatedAt: Date.now(),
            }
          : item,
    );

  writeLibrary(library);
}

/* ============================================================
 * ACTIVE RESUME
 * ============================================================ */

export function setActiveResumeId(
  id: string,
) {
  if (!isBrowser()) {
    return;
  }

  const library =
    readResumeLibrary();

  const exists =
    library.items.some(
      (item) => item.id === id,
    );

  if (!exists) {
    return;
  }

  library.activeResumeId = id;

  writeLibrary(library);
}

export function getActiveResumeId() {
  return readResumeLibrary()
    .activeResumeId;
}

/* ============================================================
 * INITIAL LIBRARY
 * ============================================================ */

export function ensureResumeLibrary(
  currentState: ResumeSnapshot,
): StoredLibrary {
  if (!isBrowser()) {
    return emptyLibrary();
  }

  const library =
    readResumeLibrary();

  if (library.items.length > 0) {
    if (
      !library.activeResumeId ||
      !library.items.some(
        (item) =>
          item.id ===
          library.activeResumeId,
      )
    ) {
      library.activeResumeId =
        library.items[0].id;

      writeLibrary(library);
    }

    return library;
  }

  const id = createId();
  const now = Date.now();

  const name =
    currentState.resumeData.personalInfo.fullName?.trim() ||
    "My Resume";

  const firstItem: ResumeLibraryItem = {
    id,
    name,
    createdAt: now,
    updatedAt: now,
  };

  writeResumeSnapshot(
    id,
    currentState,
  );

  const next: StoredLibrary = {
    version: LIBRARY_VERSION,
    activeResumeId: id,
    items: [firstItem],
  };

  writeLibrary(next);

  return next;
}

/* ============================================================
 * CREATE NEW RESUME
 * ============================================================ */

export function createResumeFromCurrent(
  state: ResumeState,
  options: CreateResumeOptions = {},
): ResumeLibraryItem {
  if (!isBrowser()) {
    throw new Error(
      "createResumeFromCurrent can only run in the browser.",
    );
  }

  const library =
    readResumeLibrary();

  const id = createId();
  const now = Date.now();

  /*
   * Save the current resume first.
   */
  const activeId =
    library.activeResumeId;

  if (activeId) {
    writeResumeSnapshot(
      activeId,
      {
        resumeData:
          state.resumeData,
        settings:
          state.settings,
        document:
          state.document,
      },
    );
  }

  /*
   * Reset the store for the new resume.
   */
  state.resetResume();

  let nextState =
    resumeStore().getState();

  /*
   * Apply selected template.
   */
  if (options.presetId) {
    nextState.setPreset(
      options.presetId,
    );

    nextState =
      resumeStore().getState();
  }

  /*
   * Blank resume.
   */
  if (
    options.startFrom ===
    "blank"
  ) {
    const current =
      resumeStore().getState();

    resumeStore().setState({
      resumeData: {
        ...current.resumeData,

        personalInfo: {
          ...current.resumeData
            .personalInfo,

          fullName: "",
          title: "",
          email: "",
          phone: "",
          location: "",
          website: "",
          linkedin: "",
          github: "",
          twitter: "",
          summary: "",
          photoUrl: "",
        },

        experience: [],
        education: [],
        projects: [],
        skills: [],
        languages: [],
        certifications: [],
        strengths: [],
        socials: [],
        customSections: [],
      },
    });

    nextState =
      resumeStore().getState();
  }

  /*
   * Save new snapshot.
   */
  writeResumeSnapshot(
    id,
    {
      resumeData:
        nextState.resumeData,
      settings:
        nextState.settings,
      document:
        nextState.document,
    },
  );

  const requestedName =
    options.name?.trim();

  const fallbackName =
    nextState.resumeData.personalInfo.fullName?.trim() ||
    "My Resume";

  const item: ResumeLibraryItem = {
    id,
    name:
      requestedName ||
      (
        fallbackName ===
        "John Doe"
          ? "My Resume"
          : fallbackName
      ),
    createdAt: now,
    updatedAt: now,
  };

  library.items = [
    ...library.items,
    item,
  ];

  library.activeResumeId = id;

  writeLibrary(library);

  return item;
}

/* ============================================================
 * SWITCH RESUME
 * ============================================================ */

export function switchResume(
  id: string,
) {
  if (!isBrowser()) {
    return false;
  }

  const snapshot =
    readResumeSnapshot(id);

  if (!snapshot) {
    return false;
  }

  setActiveResumeId(id);

  resumeStore().setState({
    ...snapshot,
  });

  /*
   * Never carry undo/redo history
   * between resumes.
   */
  resumeStore()
    .temporal
    .getState()
    .clear();

  return true;
}

/* ============================================================
 * DELETE RESUME
 * ============================================================ */

export function deleteResume(
  id: string,
) {
  if (!isBrowser()) {
    return false;
  }

  const library =
    readResumeLibrary();

  /*
   * Always keep at least one resume.
   */
  if (library.items.length <= 1) {
    return false;
  }

  const wasActive =
    library.activeResumeId === id;

  const nextItems =
    library.items.filter(
      (item) => item.id !== id,
    );

  library.items = nextItems;

  if (wasActive) {
    library.activeResumeId =
      nextItems[0]?.id ?? null;
  }

  writeLibrary(library);

  removeResumeSnapshot(id);

  if (
    wasActive &&
    library.activeResumeId
  ) {
    switchResume(
      library.activeResumeId,
    );
  }

  return true;
}

/* ============================================================
 * DUPLICATE RESUME
 * ============================================================ */

export function duplicateResume(
  id: string,
  name?: string,
) {
  if (!isBrowser()) {
    return null;
  }

  const source =
    readResumeSnapshot(id);

  if (!source) {
    return null;
  }

  const library =
    readResumeLibrary();

  const newId = createId();
  const now = Date.now();

  const sourceItem =
    library.items.find(
      (item) => item.id === id,
    );

  const newItem: ResumeLibraryItem = {
    id: newId,
    name:
      name?.trim() ||
      `${sourceItem?.name || "My Resume"} Copy`,
    createdAt: now,
    updatedAt: now,
  };

  writeResumeSnapshot(
    newId,
    source,
  );

  library.items = [
    ...library.items,
    newItem,
  ];

  library.activeResumeId =
    newId;

  writeLibrary(library);

  resumeStore().setState({
    ...source,
  });

  resumeStore()
    .temporal
    .getState()
    .clear();

  return newItem;
}