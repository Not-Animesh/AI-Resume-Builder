"use client";

import { isPersonalFieldVisible } from "@/lib/personal-fields";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { PersonalContactField } from "@/lib/types";
import { DocIcon } from "./doc-icon";
import { PersonalField } from "./personal-field";

interface ContactItemProps {
  /**
   * Registry icon name; the document renders it at a shared weight.
   */
  field: PersonalContactField;

  /**
   * Icon name from the document icon registry.
   */
  icon?: string;

  className?: string;
  style?: React.CSSProperties;

  iconClassName?: string;
  iconStyle?: React.CSSProperties;

  /**
   * Put the icon after the text.
   */
  iconAfter?: boolean;

  as?: React.ElementType;
}

/**
 * One contact line in the header.
 *
 * A contact item only exists when:
 *
 * 1. The field is enabled in personalFieldVisibility.
 * 2. The field actually contains text.
 *
 * This is important because the icon and the text belong to
 * the same contact item. We never render the icon separately.
 */
export function ContactItem({
  field,
  icon,
  className,
  style,
  iconClassName,
  iconStyle,
  iconAfter,
  as: Tag = "div",
}: ContactItemProps) {
  const value = useResumeStore(
    (state) => state.resumeData.personalInfo[field] ?? "",
  );

  const settings = useResumeStore((state) => state.settings);

  /**
   * ------------------------------------------------------------
   * FIELD VISIBILITY
   * ------------------------------------------------------------
   *
   * If the user disabled Website, LinkedIn, GitHub, Twitter,
   * Email, etc., remove the entire contact item.
   *
   * This removes:
   *
   *   icon
   *   text
   *   spacing
   *   separator-bearing element
   */
  if (!isPersonalFieldVisible(settings, field)) {
    return null;
  }

  /**
   * ------------------------------------------------------------
   * EMPTY FIELD
   * ------------------------------------------------------------
   *
   * Do NOT render empty contact fields.
   *
   * This is intentionally independent of editor mode.
   *
   * Therefore an empty Website will NOT produce:
   *
   *   🌐 Website
   *
   * or:
   *
   *   🌐
   *
   * or any empty flex item.
   */
  if (!value.trim()) {
    return null;
  }

  /**
   * ------------------------------------------------------------
   * ICON
   * ------------------------------------------------------------
   *
   * The icon is only created after the field has passed the
   * visibility and non-empty checks above.
   */
  const showIcon =
    Boolean(icon) && settings.showContactIcons !== false;

  const glyph = showIcon ? (
    <DocIcon
      name={icon!}
      className={iconClassName}
      style={{
        width: "1.15em",
        height: "1.15em",
        marginTop: "-0.08em",
        ...iconStyle,
      }}
    />
  ) : null;

  return (
    <Tag
      className={className}
      style={style}
    >
      {!iconAfter && glyph}

      <PersonalField name={field} />

      {iconAfter && glyph}
    </Tag>
  );
}