"use client";

import { Switch } from "@/components/ui/switch";
import { PERSONAL_CONTACT_FIELDS } from "@/lib/personal-fields";
import { useDocument } from "@/lib/schema/use-document";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { cn } from "@/lib/utils";
import {
  BorderField,
  BoxField,
  FillField,
  Group,
  NumberField,
  Row,
  Segmented,
} from "./controls";

/**
 * Header design/settings.
 *
 * This panel is now rendered from the collapsible Header section
 * inside Design.
 *
 * It contains:
 *
 * - Placement
 * - Arrangement
 * - Alignment
 * - Background
 * - Photo
 * - Contacts
 * - Personal field visibility
 */
export function HeaderPanel() {
  const doc = useDocument();

  const updateLayout = useResumeStore(
    (s) => s.updateLayout,
  );

  const updateSettings = useResumeStore(
    (s) => s.updateSettings,
  );

  const settings = useResumeStore(
    (s) => s.settings,
  );

  const header = doc.layout.header;
  const twoCol = doc.layout.columns === 2;

  return (
    <div className="space-y-1">
      {/* =====================================================
          PLACEMENT
          ===================================================== */}

      <Group title="Placement">
        {twoCol && (
          <Row label="Sits in">
            <Segmented
              value={header.placement}
              onChange={(placement) =>
                updateLayout({
                  header: {
                    placement,
                  },
                })
              }
              options={[
                {
                  value: "band",
                  label: "Full width",
                },
                {
                  value: "left",
                  label: "Left",
                },
                {
                  value: "right",
                  label: "Right",
                },
              ]}
            />
          </Row>
        )}

        <Row label="Arrangement">
          <Segmented
            value={header.direction}
            onChange={(direction) =>
              updateLayout({
                header: {
                  direction,
                },
              })
            }
            options={[
              {
                value: "row",
                label: "Side by side",
              },
              {
                value: "column",
                label: "Stacked",
              },
            ]}
          />
        </Row>

        <Row label="Align">
          <Segmented
            value={header.align}
            onChange={(align) =>
              updateLayout({
                header: {
                  align,
                },
              })
            }
            options={[
              {
                value: "left",
                label: "L",
              },
              {
                value: "center",
                label: "C",
              },
              {
                value: "right",
                label: "R",
              },
            ]}
          />
        </Row>
      </Group>

      {/* =====================================================
          BACKGROUND
          ===================================================== */}

      <Group title="Background">
        <Row
          label="Colour"
          hint="The band behind your name"
        >
          <FillField
            value={header.background}
            onChange={(background) =>
              updateLayout({
                header: {
                  background,
                },
              })
            }
          />
        </Row>

        <Row label="Padding">
          <BoxField
            value={header.padding}
            onChange={(padding) =>
              updateLayout({
                header: {
                  padding,
                },
              })
            }
          />
        </Row>

        <Row
          label="Border"
          stacked
        >
          <BorderField
            value={header.border}
            onChange={(border) =>
              updateLayout({
                header: {
                  border,
                },
              })
            }
          />
        </Row>
      </Group>

      {/* =====================================================
          PHOTO
          ===================================================== */}

      <Group title="Photo">
        <Row label="Show">
          <Segmented
            value={
              header.photo.visible
                ? "on"
                : "off"
            }
            onChange={(value) => {
              const visible =
                value === "on";

              updateLayout({
                header: {
                  photo: {
                    visible,
                  },
                },
              });

              updateSettings({
                showPhoto: visible,
              });
            }}
            options={[
              {
                value: "off",
                label: "Hidden",
              },
              {
                value: "on",
                label: "Shown",
              },
            ]}
          />
        </Row>

        {header.photo.visible && (
          <>
            <Row label="Shape">
              <Segmented
                value={
                  header.photo.shape
                }
                onChange={(shape) => {
                  updateLayout({
                    header: {
                      photo: {
                        shape,
                      },
                    },
                  });

                  updateSettings({
                    photoStyle: shape,
                  });
                }}
                options={[
                  {
                    value: "square",
                    label: "▢",
                  },
                  {
                    value: "rounded",
                    label: "▢˖",
                  },
                  {
                    value: "circle",
                    label: "◯",
                  },
                ]}
              />
            </Row>

            <Row label="Size">
              <NumberField
                value={
                  header.photo.size
                }
                onChange={(size) =>
                  updateLayout({
                    header: {
                      photo: {
                        size,
                      },
                    },
                  })
                }
                min={32}
                max={220}
                suffix="px"
              />
            </Row>

            {twoCol && (
              <Row
                label="Position"
                hint="Beside the name, or atop a column"
              >
                <Segmented
                  value={
                    header.photo.slot
                  }
                  onChange={(slot) =>
                    updateLayout({
                      header: {
                        photo: {
                          slot,
                        },
                      },
                    })
                  }
                  options={[
                    {
                      value: "header",
                      label: "Header",
                    },
                    {
                      value: "left",
                      label: "Left",
                    },
                    {
                      value: "right",
                      label: "Right",
                    },
                  ]}
                />
              </Row>
            )}

            <Row label="Rotation">
              <NumberField
                value={
                  header.photo.rotate
                }
                onChange={(rotate) =>
                  updateLayout({
                    header: {
                      photo: {
                        rotate,
                      },
                    },
                  })
                }
                min={-45}
                max={45}
                suffix="°"
              />
            </Row>

            <Row
              label="Border"
              stacked
            >
              <BorderField
                value={
                  header.photo.border
                }
                onChange={(border) =>
                  updateLayout({
                    header: {
                      photo: {
                        border,
                      },
                    },
                  })
                }
              />
            </Row>
          </>
        )}
      </Group>

      {/* =====================================================
          CONTACTS
          ===================================================== */}

      <Group title="Contacts">
        <Row label="Direction">
          <Segmented
            value={
              header.contacts.direction
            }
            onChange={(direction) =>
              updateLayout({
                header: {
                  contacts: {
                    direction,
                  },
                },
              })
            }
            options={[
              {
                value: "row",
                label: "Row",
              },
              {
                value: "column",
                label: "Stack",
              },
            ]}
          />
        </Row>

        <Row label="Gap">
          <NumberField
            value={
              header.contacts.gap
            }
            onChange={(gap) =>
              updateLayout({
                header: {
                  contacts: {
                    gap,
                  },
                },
              })
            }
            max={48}
            suffix="px"
          />
        </Row>

        <Row label="Icons">
          <Segmented
            value={
              header.contacts.showIcons
                ? "on"
                : "off"
            }
            onChange={(value) => {
              const showIcons =
                value === "on";

              updateLayout({
                header: {
                  contacts: {
                    showIcons,
                  },
                },
              });

              updateSettings({
                showContactIcons:
                  showIcons,
              });
            }}
            options={[
              {
                value: "off",
                label: "Off",
              },
              {
                value: "on",
                label: "On",
              },
            ]}
          />
        </Row>

        {header.contacts.showIcons && (
          <Row label="Icon side">
            <Segmented
              value={
                header.contacts
                  .iconPosition
              }
              onChange={(
                iconPosition,
              ) =>
                updateLayout({
                  header: {
                    contacts: {
                      iconPosition,
                    },
                  },
                })
              }
              options={[
                {
                  value: "before",
                  label: "Before",
                },
                {
                  value: "after",
                  label: "After",
                },
              ]}
            />
          </Row>
        )}
      </Group>

      {/* =====================================================
          FIELDS
          ===================================================== */}

      <Group title="Fields">
        <div className="space-y-1">
          {PERSONAL_CONTACT_FIELDS.map(
            ({ field, label }) => {
              const visible =
                settings
                  .personalFieldVisibility?.[
                  field
                ] !== false;

              return (
                <div
                  key={field}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 hover:bg-muted/40"
                >
                  <span
                    className={cn(
                      "text-[13px]",
                      !visible &&
                        "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>

                  <Switch
                    checked={visible}
                    onCheckedChange={(
                      next,
                    ) =>
                      updateSettings({
                        personalFieldVisibility:
                          {
                            ...settings.personalFieldVisibility,
                            [field]:
                              next,
                          },
                      })
                    }
                    aria-label={`Show ${label}`}
                  />
                </div>
              );
            },
          )}
        </div>
      </Group>
    </div>
  );
}