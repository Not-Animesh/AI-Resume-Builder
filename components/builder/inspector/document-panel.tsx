"use client";

import { PageSize } from "@/lib/schema/document";
import { PRESET_META, buildPreset } from "@/lib/schema/presets";
import {
  FONT_PAIRS,
  MARGIN_PRESETS,
  PALETTES,
  SPACING_PRESETS,
  TEXT_SIZES,
} from "@/lib/schema/style-presets";
import { useDocument } from "@/lib/schema/use-document";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { ReactNode, useState } from "react";
import { DocumentAdvanced } from "./document-advanced";
import { HeaderPanel } from "./header-panel";
import {
  ChoiceRow,
  OptionCards,
  SwatchCards,
} from "./option-cards";
import {
  ColumnsPreview,
  TemplatePreview,
} from "./previews";

const COLUMN_CHOICES = [
  {
    id: "one",
    name: "One column",
    ratio: null as number | null,
  },
  {
    id: "35-65",
    name: "Narrow left",
    ratio: 0.35,
  },
  {
    id: "50-50",
    name: "Even",
    ratio: 0.5,
  },
  {
    id: "65-35",
    name: "Narrow right",
    ratio: 0.65,
  },
];

/**
 * Reusable collapsible section used by the Design panel.
 *
 * Every major Design category gets the same visual treatment
 * so it is easy to distinguish the sections while scrolling.
 */
function DesignSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="overflow-hidden rounded-lg border bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between",
          "px-3 py-3 text-left",
          "transition-colors hover:bg-muted/40",
          open && "border-b bg-muted/30",
        )}
      >
        <span className="text-[13px] font-semibold">
          {title}
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="px-3 pb-3 pt-1">
          {children}
        </div>
      )}
    </section>
  );
}

/**
 * Whole-document Design panel.
 *
 * Design is intentionally focused on visual/document-level
 * settings and Header settings.
 *
 * Section arrangement is handled exclusively by Arrange.
 */
export function DocumentPanel() {
  const doc = useDocument();

  const setPreset = useResumeStore(
    (s) => s.setPreset,
  );

  const updateTheme = useResumeStore(
    (s) => s.updateTheme,
  );

  const updateLayout = useResumeStore(
    (s) => s.updateLayout,
  );

  const updatePage = useResumeStore(
    (s) => s.updatePage,
  );

  const updateSettings = useResumeStore(
    (s) => s.updateSettings,
  );

  const settingsFontFamily = useResumeStore(
    (s) => s.settings.fontFamily,
  );

  const {
    theme,
    layout,
    page,
  } = doc;

  const activeColumns =
    layout.columns === 1
      ? "one"
      : (
          COLUMN_CHOICES.find(
            (c) =>
              c.ratio !== null &&
              Math.abs(
                c.ratio - layout.ratio,
              ) < 0.03,
          )?.id ?? null
        );

  const activePalette =
    PALETTES.find(
      (p) =>
        p.colors.accent ===
        theme.colors.accent,
    )?.id ?? null;

  /**
   * The theme body font defaults to "inherit".
   * In that case use the sheet's configured font family.
   */
  const bodyFamily =
    theme.fonts.body.family === "inherit"
      ? settingsFontFamily
      : theme.fonts.body.family;

  const activeFont =
    FONT_PAIRS.find(
      (f) => f.body === bodyFamily,
    )?.id ?? null;

  const activeSize =
    TEXT_SIZES.find(
      (s) =>
        Math.abs(
          s.base - theme.scale.base,
        ) < 0.6,
    )?.id ?? null;

  const activeMargin =
    MARGIN_PRESETS.find(
      (m) =>
        m.value === page.margin.top,
    )?.id ?? null;

  const activeSpacing =
    SPACING_PRESETS.find(
      (s) =>
        Math.abs(
          s.lineHeight -
            theme.fonts.body.lineHeight,
        ) < 0.06,
    )?.id ?? null;

  return (
    <div className="space-y-2 p-3">
      {/* =====================================================
          TEMPLATE
          ===================================================== */}

      <DesignSection
        title="Template"
        defaultOpen
      >
        <OptionCards
          columns={3}
          value={doc.preset}
          onChange={setPreset}
          options={PRESET_META.map((p) => ({
            id: p.id,
            name: p.name,
            preview: (
              <TemplatePreview
                preset={buildPreset(
                  p.id,
                  theme.colors.accent,
                )}
              />
            ),
          }))}
        />

        <p className="mt-2 text-[11px] text-muted-foreground">
          A template is a starting point —
          everything below stays editable.
        </p>
      </DesignSection>

      {/* =====================================================
          COLOUR
          ===================================================== */}

      <DesignSection title="Colour">
        <SwatchCards
          value={activePalette}
          onChange={(id) => {
            const palette =
              PALETTES.find(
                (p) => p.id === id,
              );

            if (!palette) return;

            updateTheme({
              colors: palette.colors,
            });

            updateSettings({
              themeColor:
                palette.colors.accent,
            });
          }}
          options={PALETTES.map((p) => ({
            id: p.id,
            name: p.name,
            colors: [
              p.colors.accent,
              p.colors.heading,
              p.colors.muted,
            ],
          }))}
        />
      </DesignSection>

      {/* =====================================================
          FONT FAMILY
          ===================================================== */}

      <DesignSection title="Font family">
        <OptionCards
          columns={2}
          value={activeFont}
          onChange={(id) => {
            const pair =
              FONT_PAIRS.find(
                (f) => f.id === id,
              );

            if (!pair) return;

            updateTheme({
              fonts: {
                heading: {
                  family: pair.heading,
                },
                body: {
                  family: pair.body,
                },
              },
            });

            updateSettings({
              fontFamily: pair.body,
            });
          }}
          options={FONT_PAIRS.map((f) => ({
            id: f.id,
            name: f.name,
            preview: (
              <span
                className="text-[17px] leading-none"
                style={{
                  fontFamily:
                    f.heading,
                }}
              >
                Ag
              </span>
            ),
          }))}
        />

        <div className="mt-3 space-y-2">
          <ChoiceRow
            label="Text size"
            value={activeSize}
            onChange={(id) => {
              const size =
                TEXT_SIZES.find(
                  (s) => s.id === id,
                );

              if (size) {
                updateTheme({
                  scale: {
                    base: size.base,
                  },
                });
              }
            }}
            options={TEXT_SIZES.map(
              (s) => ({
                id: s.id,
                name: s.name,
              }),
            )}
          />

          <ChoiceRow
            label="Line spacing"
            value={activeSpacing}
            onChange={(id) => {
              const s =
                SPACING_PRESETS.find(
                  (x) => x.id === id,
                );

              if (s) {
                updateTheme({
                  fonts: {
                    body: {
                      lineHeight:
                        s.lineHeight,
                    },
                  },
                });
              }
            }}
            options={SPACING_PRESETS.map(
              (s) => ({
                id: s.id,
                name: s.name,
              }),
            )}
          />
        </div>
      </DesignSection>

      {/* =====================================================
          LAYOUT
          ===================================================== */}

      <DesignSection title="Layout">
        <OptionCards
          columns={4}
          value={activeColumns}
          onChange={(id) => {
            const choice =
              COLUMN_CHOICES.find(
                (c) => c.id === id,
              );

            if (!choice) return;

            if (choice.ratio === null) {
              updateLayout({
                columns: 1,
              });
            } else {
              updateLayout({
                columns: 2,
                ratio: choice.ratio,
              });
            }
          }}
          options={COLUMN_CHOICES.map(
            (c) => ({
              id: c.id,
              name: c.name,
              preview: (
                <ColumnsPreview
                  ratio={c.ratio}
                />
              ),
            }),
          )}
        />
      </DesignSection>

      {/* =====================================================
          PAGE
          ===================================================== */}

      <DesignSection title="Page">
        <div className="space-y-2">
          <ChoiceRow
            label="Paper"
            value={page.size}
            onChange={(size) => {
              updatePage({
                size: size as PageSize,
              });

              updateSettings({
                documentSize:
                  size as PageSize,
              });
            }}
            options={[
              {
                id: "A4",
                name: "A4",
              },
              {
                id: "Letter",
                name: "Letter",
              },
            ]}
          />

          <ChoiceRow
            label="Margins"
            value={activeMargin}
            onChange={(id) => {
              const m =
                MARGIN_PRESETS.find(
                  (x) => x.id === id,
                );

              if (m) {
                updatePage({
                  margin: {
                    top: m.value,
                    right: m.value,
                    bottom: m.value,
                    left: m.value,
                  },
                });
              }
            }}
            options={MARGIN_PRESETS.map(
              (m) => ({
                id: m.id,
                name: m.name,
              }),
            )}
          />
        </div>
      </DesignSection>

      {/* =====================================================
          ADVANCED
          ===================================================== */}

      <DesignSection title="Advanced">
        <DocumentAdvanced />
      </DesignSection>

      {/* =====================================================
          HEADER
          ===================================================== */}

      <DesignSection title="Header">
        <HeaderPanel />
      </DesignSection>
    </div>
  );
}