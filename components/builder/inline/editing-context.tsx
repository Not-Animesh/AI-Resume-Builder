"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

interface EditingContextValue {
  /**
   * Whether this is an editing surface.
   *
   * true  = editor
   * false = read-only preview
   */
  editable: boolean;

  /**
   * Style-override path of the currently
   * selected field/item/section.
   */
  activePath: string | null;

  /**
   * DOM element of the currently selected field.
   */
  activeEl: HTMLElement | null;

  /**
   * Select an editing path.
   *
   * In read-only mode this is intentionally
   * ignored so preview clicks cannot activate
   * the editor.
   */
  setActivePath: (
    path: string | null,
    el?: HTMLElement | null,
  ) => void;
}

const EditingContext =
  createContext<EditingContextValue>({
    editable: false,
    activePath: null,
    activeEl: null,
    setActivePath: () => {},
  });

export function EditingProvider({
  editable = true,
  children,
}: {
  editable?: boolean;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<{
    path: string | null;
    el: HTMLElement | null;
  }>({
    path: null,
    el: null,
  });

  const setActivePath = useCallback(
    (
      path: string | null,
      el?: HTMLElement | null,
    ) => {
      /*
       * IMPORTANT:
       *
       * Read-only previews must never create
       * an active editing selection.
       */
      if (!editable) {
        setActive({
          path: null,
          el: null,
        });

        return;
      }

      setActive({
        path,
        el: el ?? null,
      });
    },
    [editable],
  );

  return (
    <EditingContext.Provider
      value={{
        editable,
        activePath: editable
          ? active.path
          : null,
        activeEl: editable
          ? active.el
          : null,
        setActivePath,
      }}
    >
      {children}
    </EditingContext.Provider>
  );
}

export const useEditing = () =>
  useContext(EditingContext);

/**
 * ============================================================
 * SELECTION HELPERS
 * ============================================================
 */

export function isSectionActive(
  activePath: string | null,
  sectionId: string,
): boolean {
  return (
    activePath === sectionId ||
    activePath === `${sectionId}.heading`
  );
}

export function isItemActive(
  activePath: string | null,
  sectionKey: string,
  itemId: string,
): boolean {
  if (!activePath) {
    return false;
  }

  const prefix =
    `${sectionKey}.${itemId}`;

  return (
    activePath === prefix ||
    activePath.startsWith(`${prefix}.`)
  );
}

export function isPersonalActive(
  activePath: string | null,
): boolean {
  return (
    activePath === "personalInfo" ||
    !!activePath?.startsWith(
      "personalInfo.",
    )
  );
}

/**
 * True for field-level paths.
 *
 * personalInfo.email
 * experience.<id>.title
 */
export function isFieldPath(
  activePath: string | null,
): boolean {
  if (!activePath) {
    return false;
  }

  if (activePath.endsWith(".heading")) {
    return false;
  }

  const rest =
    activePath.startsWith("custom:")
      ? activePath.slice("custom:".length)
      : activePath;

  const depth =
    rest.split(".").length;

  return activePath.startsWith(
    "personalInfo.",
  )
    ? depth === 2
    : depth >= 3;
}