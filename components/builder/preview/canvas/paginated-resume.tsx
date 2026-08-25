"use client";

import {
  useEffect,
  useRef,
} from "react";

import {
  ResumeDocument,
  SectionNode,
  fontSizeAt,
} from "@/lib/schema/document";

import {
  contentHeight,
  fontStyle,
  isDarkFill,
  pageDimensions,
} from "@/lib/schema/css";

import {
  effectiveColumn,
  useDocument,
} from "@/lib/schema/use-document";

import {
  EditingProvider,
  useEditing,
} from "@/components/builder/inline/editing-context";

import {
  ColumnKey,
  PageModel,
  distribute,
  trimEmptyPages,
} from "@/lib/pagination/distribute";

import {
  useMeasuredSections,
} from "@/lib/pagination/use-measure";

import { CertificationsSection } from "../sections/certifications-section";
import { CustomSectionRenderer } from "../sections/custom-section";
import { EducationSection } from "../sections/education-section";
import { ExperienceSection } from "../sections/experience-section";
import { LanguagesSection } from "../sections/languages-section";
import { ProjectsSection } from "../sections/projects-section";
import { SkillsSection } from "../sections/skills-section";
import { SocialsSection } from "../sections/socials-section";
import { StrengthsSection } from "../sections/strengths-section";
import { SummarySection } from "../sections/summary-section";
import { PageCanvas } from "./page-canvas";

const RENDERERS = {
  summary: SummarySection,
  experience: ExperienceSection,
  education: EducationSection,
  projects: ProjectsSection,
  strengths: StrengthsSection,
  skills: SkillsSection,
  socials: SocialsSection,
  languages: LanguagesSection,
  certifications: CertificationsSection,
  custom: CustomSectionRenderer,
} as const;

export interface PaginatedResumeProps {
  doc?: ResumeDocument;

  /**
   * true  = normal editor
   * false = completely read-only preview
   */
  editable?: boolean;

  /**
   * Rendered in free space at the foot
   * of a column.
   */
  columnFooter?: (
    column: ColumnKey,
    pageIndex: number,
    freeSpace: number,
    sectionCount: number,
  ) => React.ReactNode;

  /**
   * Notified whenever page count changes.
   */
  onPageCount?: (
    count: number,
  ) => void;

  /**
   * Wrap each page box.
   */
  pageWrapper?: (
    page: React.ReactNode,
    index: number,
    total: number,
  ) => React.ReactNode;
}

/**
 * Internal renderer.
 *
 * Keeping this separate allows PaginatedResume
 * to put a real EditingProvider boundary around
 * the entire resume preview.
 */
function PaginatedResumeInner({
  doc: docProp,
  editable,
  columnFooter,
  pageWrapper,
  onPageCount,
}: PaginatedResumeProps & {
  editable: boolean;
}) {
  const live = useDocument();

  const doc =
    docProp ?? live;

  const layerRef =
    useRef<HTMLDivElement>(null);

  const {
    setActivePath,
  } = useEditing();

  const {
    measured,
    chrome,
    ready,
  } = useMeasuredSections(
    layerRef,
    doc,
  );

  const dims =
    pageDimensions(
      doc.page,
    );

  const usable =
    contentHeight(
      doc.page,
    );

  /**
   * Render one section.
   */
  const renderSection = (
    node: SectionNode,
    itemRange?: [
      number,
      number,
    ],
    continued?: boolean,
  ) => {
    const column =
      effectiveColumn(
        doc,
        node,
      ) === "right"
        ? "right"
        : "left";

    const Renderer =
      RENDERERS[node.type] ??
      RENDERERS.custom;

    return (
      <Renderer
        key={`${node.id}-${
          itemRange?.[0] ?? 0
        }`}
        node={node}
        theme={doc.theme}
        onFill={isDarkFill(
          doc.layout.fills[
            column
          ],
        )}
        itemRange={
          itemRange
        }
        continued={
          continued
        }
        editable={
          editable
        }
      />
    );
  };

  /**
   * Calculate available height.
   */
  const heightFor = (
    column: ColumnKey,
    pageIndex: number,
  ) => {
    const padKey =
      column === "full"
        ? "left"
        : column;

    let height =
      usable -
      chrome.columnPadding[
        padKey
      ];

    if (pageIndex === 0) {
      const headerHitsColumn =
        chrome.headerColumn ===
          "band" ||
        chrome.headerColumn ===
          column ||
        (column === "full" &&
          chrome.headerColumn ===
            "left");

      if (headerHitsColumn) {
        height -=
          chrome.headerHeight;
      }

      if (
        chrome.photoColumn ===
        column
      ) {
        height -=
          chrome.photoHeight;
      }
    }

    return height;
  };

  const pages: PageModel[] =
    ready
      ? trimEmptyPages(
          distribute(
            measured,
            {
              contentHeight:
                usable,
              heightFor,
            },
          ),
        )
      : [];

  const total =
    pages.length || 1;

  useEffect(() => {
    onPageCount?.(total);
  }, [
    total,
    onPageCount,
  ]);

  const documentStyle = {
    ...fontStyle(
      doc.theme.fonts.body,
    ),

    fontSize:
      fontSizeAt(
        doc.theme,
        0,
      ),

    color:
      doc.theme.colors.text,
  };

  const body = (
    <>
      {/* ======================================================
          MEASURE LAYER
      ====================================================== */}

      <div
        aria-hidden
        data-measure-layer
        className="pointer-events-none absolute opacity-0"
        style={{
          top: 0,
          left: 0,
          width: dims.width,
          height: 0,
          overflow: "hidden",
          contain:
            "size layout",
        }}
      >
        <div
          ref={layerRef}
          style={
            documentStyle
          }
        >
          <PageCanvas
            doc={doc}
            renderSection={(
              node,
            ) =>
              renderSection(
                node,
              )
            }
          />
        </div>
      </div>

      {/* ======================================================
          REAL PAGES
      ====================================================== */}

      {(pages.length
        ? pages
        : [null]
      ).map(
        (
          page,
          index,
        ) => {
          const content = (
            <div
              data-page={index}
              className="relative flex flex-col bg-white"
              style={{
                ...documentStyle,
                width:
                  dims.width,
                height:
                  dims.height,
                overflow:
                  "hidden",
              }}
            >
              <PageCanvas
                doc={doc}
                pageIndex={
                  index
                }

                /*
                 * No drag/drop zones
                 * in read-only mode.
                 */
                dropZones={
                  editable &&
                  !!page
                }

                /*
                 * No background
                 * selection in preview.
                 */
                onBackgroundClick={
                  editable
                    ? setActivePath
                    : undefined
                }

                renderSection={(
                  node,
                ) => {
                  /*
                   * Before pagination
                   * is ready.
                   */
                  if (!page) {
                    return renderSection(
                      node,
                    );
                  }

                  const key =
                    effectiveColumn(
                      doc,
                      node,
                    ) as ColumnKey;

                  const slots =
                    page
                      .columns[
                        key
                      ]
                      .slots
                      .filter(
                        (
                          slot,
                        ) =>
                          slot.sectionId ===
                          node.id,
                      );

                  if (
                    !slots.length
                  ) {
                    return null;
                  }

                  return slots.map(
                    (
                      slot,
                    ) =>
                      renderSection(
                        node,
                        [
                          slot.itemStart,
                          slot.itemEnd,
                        ],
                        slot.continued,
                      ),
                  );
                }}

                /*
                 * Column footer is only
                 * relevant to the editor.
                 */
                columnFooter={
                  editable &&
                  columnFooter &&
                  page
                    ? (col) =>
                        columnFooter(
                          col as ColumnKey,
                          index,
                          page
                            .columns[
                              col as ColumnKey
                            ].free,
                          page
                            .columns[
                              col as ColumnKey
                            ].slots
                            .length,
                        )
                    : undefined
                }
              />
            </div>
          );

          return (
            <div
              key={index}
              data-print-passthrough
              className={
                index <
                total - 1
                  ? "mb-12"
                  : undefined
              }
            >
              {/* Page controls are editor-only. */}
              {editable &&
                total > 1 && (
                  <div
                    data-editor-only
                    className="mb-1.5 flex select-none items-center gap-2"
                  >
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Page{" "}
                      {index + 1}
                    </span>

                    <span className="h-px flex-1 bg-border" />

                    <span className="text-[11px] text-muted-foreground/70">
                      {index + 1}{" "}
                      /{" "}
                      {total}
                    </span>
                  </div>
                )}

              {pageWrapper
                ? pageWrapper(
                    content,
                    index,
                    total,
                  )
                : content}
            </div>
          );
        },
      )}
    </>
  );

  const pageCss = `
    @page {
      size: ${dims.width}px ${dims.height}px;
      margin: 0;
    }
  `;

  return (
    <div
      className="relative"
      data-print-passthrough
    >
      <style>
        {pageCss}
      </style>

      {body}
    </div>
  );
}

/**
 * ============================================================
 * PUBLIC COMPONENT
 * ============================================================
 *
 * This is the important fix.
 *
 * When editable=false, the preview gets its own
 * EditingProvider and therefore CANNOT inherit the
 * editor's editable=true context.
 */
export function PaginatedResume({
  editable = true,
  ...props
}: PaginatedResumeProps) {
  return (
    <EditingProvider
      editable={editable}
    >
      <PaginatedResumeInner
        {...props}
        editable={editable}
      />
    </EditingProvider>
  );
}