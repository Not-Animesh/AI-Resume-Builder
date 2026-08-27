"use client";

import { useEditing } from "@/components/builder/inline/editing-context";
import { PhotoPopover } from "@/components/builder/inline/photo-popover";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { cn } from "@/lib/utils";
import { ImagePlus, User } from "lucide-react";
import Image from "next/image";

interface ResumePhotoProps {
  /** Rendered pixel size, used for the next/image intrinsic size. */
  size: number;

  photoBorderRadius: string;

  /** Classes for the framed photo box (size, border, shadow, …). */
  className?: string;

  style?: React.CSSProperties;

  /** Extra classes for the fallback silhouette (padding / background). */
  placeholderClassName?: string;

  alt?: string;
}

/**
 * Header photo.
 *
 * There are three possible states:
 *
 * 1. Photo exists
 *    → render the actual image.
 *
 * 2. Photo is removed while editing
 *    → show an editor-only placeholder so the user can restore it.
 *
 * 3. Photo is removed outside the editor / during print
 *    → render nothing.
 *
 * All editor-only photo UI is explicitly marked with
 * data-editor-only so it can never appear in PDF/print output.
 */
export function ResumePhoto({
  size,
  photoBorderRadius,
  className,
  style,
  placeholderClassName,
  alt,
}: ResumePhotoProps) {
  const { editable } = useEditing();

  const photoUrl = useResumeStore(
    (s) => s.resumeData.personalInfo.photoUrl,
  );

  const fullName = useResumeStore(
    (s) => s.resumeData.personalInfo.fullName,
  );

  const showPhoto = useResumeStore(
    (s) => s.settings.showPhoto,
  );

  const updateSettings = useResumeStore(
    (s) => s.updateSettings,
  );

  /**
   * PHOTO HIDDEN
   *
   * Keep a restore button in the editor.
   *
   * It is explicitly editor-only so it cannot appear
   * in print/PDF.
   */
  if (showPhoto === false) {
    if (!editable) {
      return null;
    }

    return (
      <button
        type="button"
        title="Show photo"
        data-editor-only
        onClick={() =>
          updateSettings({
            showPhoto: true,
          })
        }
        className={cn(
          "flex flex-col items-center justify-center gap-0.5 border border-dashed border-current opacity-30 transition-opacity hover:opacity-80",
          className,
        )}
        style={{
          ...style,
          borderRadius: photoBorderRadius,
        }}
        contentEditable={false}
      >
        <ImagePlus className="h-5 w-5" />

        <span className="text-[7px] uppercase tracking-wide">
          Show photo
        </span>
      </button>
    );
  }

  /**
   * NO PHOTO
   *
   * Outside the editor, there is simply no photo.
   *
   * This prevents a silhouette / placeholder from being
   * rendered into the actual resume or PDF.
   */
  if (!photoUrl && !editable) {
    return null;
  }

  return (
    <PhotoPopover>
      <div
        className={cn(
          "overflow-hidden",
          className,
        )}
        style={{
          ...style,
          borderRadius: photoBorderRadius,
        }}
      >
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={alt || fullName}
            className="h-full w-full object-cover"
            width={size}
            height={size}
          />
        ) : (
          /**
           * PHOTO PLACEHOLDER
           *
           * This is useful while editing, but it is NOT
           * part of the resume itself.
           *
           * data-editor-only makes the print CSS remove
           * this complete element.
           */
          <div
            data-editor-only
            className={cn(
              "flex h-full w-full items-center justify-center",
              placeholderClassName,
            )}
          >
            <User className="h-full w-full opacity-40" />
          </div>
        )}
      </div>
    </PhotoPopover>
  );
}