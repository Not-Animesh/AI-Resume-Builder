"use client";

import { useEditing } from "@/components/builder/inline/editing-context";
import { StylePopover } from "@/components/builder/inline/style-toolbar";
import { useDocument } from "@/lib/schema/use-document";
import { cn } from "@/lib/utils";
import { PanelRightClose } from "lucide-react";
import { DocumentPanel } from "./document-panel";

type InspectorProps = {
  /**
   * Drawer state below the desktop breakpoint; docked panel above it.
   */
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Design inspector.
 *
 * Design contains:
 *
 * - Document appearance
 * - Page setup
 * - Header design
 *
 * Section arrangement, visibility, adding/removing sections,
 * restoring sections, and moving sections between columns
 * belong exclusively to Arrange.
 */
export function Inspector({
  open,
  onOpenChange,
}: InspectorProps) {
  const { activePath } = useEditing();
  const doc = useDocument();

  const sectionId = doc.sections.find(
    (s) =>
      activePath === s.id ||
      activePath?.startsWith(`${s.id}.`),
  )?.id;

  /**
   * A selection deeper than the section itself can carry
   * its own style override.
   *
   * "experience.<id>" targets one item.
   * "experience.<id>.title" targets one field.
   */
  const override = (() => {
    if (!activePath || !sectionId) {
      return null;
    }

    const rest = activePath
      .slice(sectionId.length)
      .replace(/^\./, "");

    if (!rest || rest === "heading") {
      return null;
    }

    const depth = rest.split(".").length;

    return {
      path: activePath,
      label:
        depth > 1
          ? "Override — this field"
          : "Override — this item",
      action:
        depth > 1
          ? "Style this field only"
          : "Style this item only",
    };
  })();

  return (
    <>
      {/* Mobile drawer backdrop */}
      {open && (
        <button
          type="button"
          aria-label="Close properties"
          data-editor-only
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        data-editor-only
        data-keeps-selection
        className={cn(
          "border-l bg-card flex-col h-full min-h-0",
          "lg:static lg:flex lg:w-full lg:min-w-0 lg:shrink-0 lg:shadow-none",
          open
            ? "fixed inset-y-0 right-0 z-50 flex w-[86vw] max-w-sm shadow-2xl"
            : "hidden",
        )}
      >
        {/* Mobile panel header */}
        <div className="flex shrink-0 items-center gap-1 border-b px-3 py-2">
          {/* <span className="text-[13px] font-medium">
            Design
          </span> */}

          <button
            type="button"
            title="Hide properties"
            onClick={() => onOpenChange(false)}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded hover:bg-muted lg:hidden"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        </div>

        {/* Design content */}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <DocumentPanel />
        </div>

        {/* Contextual item/field override */}
        {override && (
          <div className="shrink-0 space-y-1 border-t bg-card p-2">
            <StylePopover
              path={override.path}
              label={override.label}
            >
              <button
                type="button"
                className="w-full rounded-md border px-2 py-1.5 text-[13px] hover:bg-muted"
              >
                {override.action}
              </button>
            </StylePopover>

            <p className="text-center text-[11px] text-muted-foreground">
              Overrides just this one, on top of the section
              settings above.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}