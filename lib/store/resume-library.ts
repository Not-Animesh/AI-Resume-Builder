"use client";

import {
  createDetachedStore,
  resumeStore,
  type ResumeState,
} from "./useResumeStore";

const LIBRARY_KEY =
  "zenithai-resume-library";

const SNAPSHOT_PREFIX =
  "zenithai-resume-snapshot:";

const LIBRARY_VERSION = 3;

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
  "resumeData" |
    "settings" |
    "document"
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

const emptyLibrary =
  (): StoredLibrary => ({
    version:
      LIBRARY_VERSION,

    activeResumeId:
      null,

    items: [],
  });

function isBrowser() {
  return (
    typeof window !==
    "undefined"
  );
}

function createId() {
  if (
    typeof crypto !==
      "undefined" &&
    typeof crypto.randomUUID ===
      "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

/*
 * Deep clone a snapshot.
 *
 * Each resume must have completely independent
 * nested objects and arrays.
 */

function cloneSnapshot(
  snapshot: ResumeSnapshot,
): ResumeSnapshot {
  return structuredClone(
    snapshot,
  );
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

    const parsed =
      JSON.parse(
        raw,
      ) as Partial<StoredLibrary>;

    const items =
      Array.isArray(
        parsed.items,
      )
        ? parsed.items.filter(
            (
              item,
            ): item is ResumeLibraryItem =>
              Boolean(
                item &&
                  typeof item.id ===
                    "string" &&
                  typeof item.name ===
                    "string",
              ),
          )
        : [];

    /*
     * IMPORTANT:
     *
     * If the library is empty, activeResumeId
     * MUST remain null.
     *
     * We do not automatically recreate a resume.
     */

    if (items.length === 0) {
      return {
        version:
          LIBRARY_VERSION,

        activeResumeId:
          null,

        items: [],
      };
    }

    const activeResumeId =
      parsed.activeResumeId &&
      items.some(
        (item) =>
          item.id ===
          parsed.activeResumeId,
      )
        ? parsed.activeResumeId
        : items[0]?.id ??
          null;

    return {
      version:
        LIBRARY_VERSION,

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

      version:
        LIBRARY_VERSION,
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
      JSON.parse(
        raw,
      ) as ResumeSnapshot;

    if (
      !parsed?.resumeData ||
      !parsed?.settings ||
      !parsed?.document
    ) {
      return null;
    }

    return cloneSnapshot(
      parsed,
    );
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
    JSON.stringify(
      cloneSnapshot(
        snapshot,
      ),
    ),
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
      (item) =>
        item.id === id,
    );

  const previous =
    readResumeSnapshot(id);

  const previousJson =
    previous
      ? JSON.stringify(
          previous,
        )
      : null;

  const snapshot =
    cloneSnapshot(
      state,
    );

  const currentJson =
    JSON.stringify(
      snapshot,
    );

  const changed =
    previousJson !==
    currentJson;

  /*
   * Nothing changed.
   */

  if (
    existing &&
    !changed
  ) {
    /*
     * Make sure the active ID is still correct.
     */

    if (
      library.activeResumeId !==
      id
    ) {
      library.activeResumeId =
        id;

      writeLibrary(
        library,
      );
    }

    return false;
  }

  /*
   * Save snapshot.
   */

  writeResumeSnapshot(
    id,
    snapshot,
  );

  const now =
    Date.now();

  /*
   * Existing resume.
   */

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
    /*
     * New library item.
     */

    library.items = [
      ...library.items,

      {
        id,

        name:
          snapshot
            .resumeData
            .personalInfo
            .fullName
            ?.trim() ||
          "My Resume",

        createdAt:
          now,

        updatedAt:
          now,
      },
    ];
  }

  library.activeResumeId =
    id;

  writeLibrary(
    library,
  );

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
    name.trim() ||
    "My Resume";

  library.items =
    library.items.map(
      (item) =>
        item.id === id
          ? {
              ...item,

              name: cleanName,

              updatedAt:
                Date.now(),
            }
          : item,
    );

  writeLibrary(
    library,
  );
}

/* ============================================================
 * ACTIVE RESUME
 * ============================================================ */

export function setActiveResumeId(
  id: string | null,
) {
  if (!isBrowser()) {
    return;
  }

  const library =
    readResumeLibrary();

  /*
   * No active resume.
   */

  if (id === null) {
    library.activeResumeId =
      null;

    writeLibrary(
      library,
    );

    return;
  }

  const exists =
    library.items.some(
      (item) =>
        item.id === id,
    );

  if (!exists) {
    return;
  }

  library.activeResumeId =
    id;

  writeLibrary(
    library,
  );
}

export function getActiveResumeId() {
  return readResumeLibrary()
    .activeResumeId;
}

/* ============================================================
 * INITIAL LIBRARY
 *
 * IMPORTANT:
 *
 * An empty library is a valid state.
 *
 * We intentionally DO NOT create a resume here.
 * ============================================================ */

export function ensureResumeLibrary(
  currentState: ResumeSnapshot,
): StoredLibrary {
  if (!isBrowser()) {
    return emptyLibrary();
  }

  const library =
    readResumeLibrary();

  /*
   * Existing library.
   */

  if (
    library.items.length >
    0
  ) {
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

      writeLibrary(
        library,
      );
    }

    return library;
  }

  /*
   * IMPORTANT:
   *
   * Do not automatically create the first resume.
   *
   * The user must explicitly click
   * "Create Resume".
   */

  return library;
}

/* ============================================================
 * CREATE NEW RESUME
 *
 * IMPORTANT:
 *
 * The current global editor store is NEVER reset
 * while constructing the new resume.
 *
 * A detached store is used instead.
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

  const id =
    createId();

  const now =
    Date.now();

  /*
   * ==========================================================
   * 1. SAVE CURRENT RESUME
   * ==========================================================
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
   * ==========================================================
   * 2. CREATE DETACHED WORKSPACE
   * ==========================================================
   */

  const currentSnapshot =
    cloneSnapshot({
      resumeData:
        state.resumeData,

      settings:
        state.settings,

      document:
        state.document,
    });

  const draftStore =
    createDetachedStore(
      currentSnapshot,
    );

  /*
   * ==========================================================
   * 3. RESET ONLY THE DETACHED STORE
   * ==========================================================
   */

  draftStore
    .getState()
    .resetResume();

  let draftState =
    draftStore.getState();

  /*
   * ==========================================================
   * 4. APPLY TEMPLATE
   * ==========================================================
   */

  if (
    options.presetId
  ) {
    draftState.setPreset(
      options.presetId,
    );

    draftState =
      draftStore.getState();
  }

  /*
   * ==========================================================
   * 5. BLANK RESUME
   * ==========================================================
   */

  if (
    options.startFrom ===
    "blank"
  ) {
    const current =
      draftStore.getState();

    draftStore.setState({
      resumeData: {
        ...current.resumeData,

        personalInfo: {
          ...current
            .resumeData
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

    draftState =
      draftStore.getState();
  }

  /*
   * ==========================================================
   * 6. CREATE COMPLETELY INDEPENDENT SNAPSHOT
   * ==========================================================
   */

  const newSnapshot =
    cloneSnapshot({
      resumeData:
        draftState.resumeData,

      settings:
        draftState.settings,

      document:
        draftState.document,
    });

  /*
   * ==========================================================
   * 7. SAVE NEW SNAPSHOT
   * ==========================================================
   */

  writeResumeSnapshot(
    id,
    newSnapshot,
  );

  /*
   * ==========================================================
   * 8. CREATE LIBRARY ITEM
   * ==========================================================
   */

  const requestedName =
    options.name?.trim();

  const fallbackName =
    newSnapshot
      .resumeData
      .personalInfo
      .fullName
      ?.trim() ||
    "My Resume";

  const item: ResumeLibraryItem =
    {
      id,

      name:
        requestedName ||
        (
          fallbackName ===
          "John Doe"
            ? "My Resume"
            : fallbackName
        ),

      createdAt:
        now,

      updatedAt:
        now,
    };

  /*
   * ==========================================================
   * 9. ADD TO LIBRARY
   * ==========================================================
   */

  library.items = [
    ...library.items,

    item,
  ];

  library.activeResumeId =
    id;

  writeLibrary(
    library,
  );

  /*
   * ==========================================================
   * 10. LOAD ONLY THE NEW RESUME INTO EDITOR
   * ==========================================================
   */

  resumeStore().setState({
    ...newSnapshot,
  });

  /*
   * Never inherit undo history from old resume.
   */

  resumeStore()
    .temporal
    .getState()
    .clear();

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

  /*
   * Mark active.
   */

  setActiveResumeId(
    id,
  );

  /*
   * Load a deep-cloned snapshot.
   */

  resumeStore().setState({
    ...cloneSnapshot(
      snapshot,
    ),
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
 *
 * IMPORTANT:
 *
 * ZERO resumes is valid.
 * ============================================================ */

export function deleteResume(
  id: string,
) {
  if (!isBrowser()) {
    return false;
  }

  const library =
    readResumeLibrary();

  const exists =
    library.items.some(
      (item) =>
        item.id === id,
    );

  if (!exists) {
    return false;
  }

  const wasActive =
    library.activeResumeId ===
    id;

  /*
   * Remove item.
   */

  const nextItems =
    library.items.filter(
      (item) =>
        item.id !== id,
    );

  library.items =
    nextItems;

  /*
   * If active resume was deleted:
   *
   * - use another resume if available
   * - otherwise null
   */

  if (wasActive) {
    library.activeResumeId =
      nextItems[0]?.id ??
      null;
  }

  /*
   * Save library BEFORE loading
   * another resume.
   */

  writeLibrary(
    library,
  );

  /*
   * Remove actual snapshot.
   */

  removeResumeSnapshot(
    id,
  );

  /*
   * ==========================================================
   * ANOTHER RESUME EXISTS
   * ==========================================================
   */

  if (
    wasActive &&
    library.activeResumeId
  ) {
    switchResume(
      library.activeResumeId,
    );

    return true;
  }

  /*
   * ==========================================================
   * ZERO RESUMES REMAIN
   * ==========================================================
   */

  if (
    wasActive &&
    !library.activeResumeId
  ) {
    /*
     * Clear editor so deleted data does not remain
     * visible in the shared store.
     */

    resumeStore()
      .getState()
      .resetResume();

    resumeStore()
      .temporal
      .getState()
      .clear();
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

  const newId =
    createId();

  const now =
    Date.now();

  const sourceItem =
    library.items.find(
      (item) =>
        item.id === id,
    );

  /*
   * Deep clone source.
   */

  const clonedSource =
    cloneSnapshot(
      source,
    );

  const newItem: ResumeLibraryItem =
    {
      id: newId,

      name:
        name?.trim() ||
        `${sourceItem?.name || "My Resume"} Copy`,

      createdAt:
        now,

      updatedAt:
        now,
    };

  /*
   * Save independent snapshot.
   */

  writeResumeSnapshot(
    newId,
    clonedSource,
  );

  /*
   * Add library item.
   */

  library.items = [
    ...library.items,

    newItem,
  ];

  /*
   * Duplicate becomes active.
   */

  library.activeResumeId =
    newId;

  writeLibrary(
    library,
  );

  /*
   * Load duplicate into editor.
   */

  resumeStore().setState({
    ...clonedSource,
  });

  resumeStore()
    .temporal
    .getState()
    .clear();

  return newItem;
}