"use client";

import {
  resumeStore,
  type ResumeState,
} from "./useResumeStore";

const LIBRARY_KEY = "zenithai-resume-library";
const SNAPSHOT_PREFIX = "zenithai-resume-snapshot:";
const LIBRARY_VERSION = 1;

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

const emptyLibrary = (): StoredLibrary => ({
  version: LIBRARY_VERSION,
  activeResumeId: null,
  items: [],
});

function isBrowser() {
  return typeof window !== "undefined";
}

export function readResumeLibrary(): StoredLibrary {
  if (!isBrowser()) {
    return emptyLibrary();
  }

  try {
    const raw =
      window.localStorage.getItem(LIBRARY_KEY);

    if (!raw) {
      return emptyLibrary();
    }

    const parsed = JSON.parse(raw) as Partial<StoredLibrary>;

    return {
      version: LIBRARY_VERSION,
      activeResumeId:
        parsed.activeResumeId ?? null,
      items: Array.isArray(parsed.items)
        ? parsed.items
        : [],
    };
  } catch {
    return emptyLibrary();
  }
}

function writeLibrary(
  library: StoredLibrary,
) {
  if (!isBrowser()) return;

  window.localStorage.setItem(
    LIBRARY_KEY,
    JSON.stringify(library),
  );
}

export function readResumeSnapshot(
  id: string,
): ResumeSnapshot | null {
  if (!isBrowser()) return null;

  try {
    const raw =
      window.localStorage.getItem(
        `${SNAPSHOT_PREFIX}${id}`,
      );

    if (!raw) return null;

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
  if (!isBrowser()) return;

  window.localStorage.setItem(
    `${SNAPSHOT_PREFIX}${id}`,
    JSON.stringify(snapshot),
  );
}

export function removeResumeSnapshot(
  id: string,
) {
  if (!isBrowser()) return;

  window.localStorage.removeItem(
    `${SNAPSHOT_PREFIX}${id}`,
  );
}

export function saveActiveResume(
  id: string,
  state: ResumeSnapshot,
) {
  writeResumeSnapshot(id, state);

  const library = readResumeLibrary();
  const now = Date.now();

  const existing = library.items.find(
    (item) => item.id === id,
  );

  if (existing) {
    library.items = library.items.map(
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
}

export function updateResumeName(
  id: string,
  name: string,
) {
  const library = readResumeLibrary();

  library.items = library.items.map(
    (item) =>
      item.id === id
        ? {
            ...item,
            name:
              name.trim() || "My Resume",
            updatedAt: Date.now(),
          }
        : item,
  );

  writeLibrary(library);
}

export function setActiveResumeId(
  id: string,
) {
  const library = readResumeLibrary();

  library.activeResumeId = id;

  writeLibrary(library);
}

export function getActiveResumeId() {
  return readResumeLibrary().activeResumeId;
}

export function ensureResumeLibrary(
  currentState: ResumeSnapshot,
): StoredLibrary {
  const library = readResumeLibrary();

  if (library.items.length > 0) {
    if (!library.activeResumeId) {
      library.activeResumeId =
        library.items[0].id;

      writeLibrary(library);
    }

    return library;
  }

  const id = crypto.randomUUID();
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

  writeResumeSnapshot(id, currentState);

  const next: StoredLibrary = {
    version: LIBRARY_VERSION,
    activeResumeId: id,
    items: [firstItem],
  };

  writeLibrary(next);

  return next;
}

export function createResumeFromCurrent(
  state: ResumeState,
): ResumeLibraryItem {
  const library = readResumeLibrary();

  const id = crypto.randomUUID();
  const now = Date.now();

  /*
   * Save current resume before creating another one.
   */
  const activeId =
    library.activeResumeId;

  if (activeId) {
    writeResumeSnapshot(activeId, {
      resumeData: state.resumeData,
      settings: state.settings,
      document: state.document,
    });
  }

  /*
   * Start new resume from the application's
   * existing default resume.
   */
  state.resetResume();

  const nextState =
    resumeStore().getState();

  const name =
    nextState.resumeData.personalInfo.fullName?.trim() ||
    "My Resume";

  const item: ResumeLibraryItem = {
    id,
    name:
      name === "John Doe"
        ? "My Resume"
        : name,
    createdAt: now,
    updatedAt: now,
  };

  writeResumeSnapshot(id, {
    resumeData: nextState.resumeData,
    settings: nextState.settings,
    document: nextState.document,
  });

  library.items = [
    ...library.items,
    item,
  ];

  library.activeResumeId = id;

  writeLibrary(library);

  resumeStore()
    .temporal
    .getState()
    .clear();

  return item;
}

export function switchResume(
  id: string,
) {
  const snapshot =
    readResumeSnapshot(id);

  if (!snapshot) return false;

  setActiveResumeId(id);

  resumeStore().setState({
    ...snapshot,
  });

  resumeStore()
    .temporal
    .getState()
    .clear();

  return true;
}

export function duplicateResume(
  id: string,
): ResumeLibraryItem | null {
  const snapshot =
    readResumeSnapshot(id);

  if (!snapshot) return null;

  const library = readResumeLibrary();

  const source = library.items.find(
    (item) => item.id === id,
  );

  if (!source) return null;

  const newId =
    crypto.randomUUID();

  const now = Date.now();

  const item: ResumeLibraryItem = {
    id: newId,
    name: `${source.name || "My Resume"} Copy`,
    createdAt: now,
    updatedAt: now,
  };

  /*
   * Duplicate the complete resume snapshot.
   */
  writeResumeSnapshot(
    newId,
    snapshot,
  );

  library.items = [
    ...library.items,
    item,
  ];

  /*
   * The duplicated resume becomes active.
   */
  library.activeResumeId = newId;

  writeLibrary(library);

  resumeStore().setState({
    ...snapshot,
  });

  resumeStore()
    .temporal
    .getState()
    .clear();

  return item;
}

export function deleteResume(
  id: string,
) {
  const library = readResumeLibrary();

  /*
   * Always keep at least one resume.
   */
  if (library.items.length <= 1) {
    return false;
  }

  const nextItems =
    library.items.filter(
      (item) => item.id !== id,
    );

  const wasActive =
    library.activeResumeId === id;

  if (wasActive) {
    library.activeResumeId =
      nextItems[0]?.id ?? null;
  }

  library.items = nextItems;

  writeLibrary(library);

  removeResumeSnapshot(id);

  return {
    deleted: true,
    nextActiveId:
      wasActive
        ? library.activeResumeId
        : null,
  };
}