"use client";

/**
 * Share links created by this browser.
 *
 * A share link is associated with the resume that was active when
 * the link was created.
 *
 * The actual resume contents are NOT stored here.
 *
 * This local list only remembers:
 * - which share ID was created
 * - the full URL
 * - when it was created
 * - when it expires
 * - which local resume created it
 *
 * The server still knows nothing about the owner of a share.
 */

const KEY = "resume-share-links";

export interface ShareLink {
  id: string;

  /**
   * Full link including the #k=<key> fragment.
   *
   * The encryption key exists only inside this URL fragment.
   */
  url: string;

  createdAt: number;

  expiresAt: number;

  /**
   * Local ZenithAI resume ID that created this link.
   *
   * This is intentionally local metadata.
   * It is never sent to the share server.
   */
  resumeId: string;
}

/**
 * Read all non-expired share links created by this browser.
 */
export function readShareLinks(): ShareLink[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return [];
  }

  try {
    const raw =
      window.localStorage.getItem(
        KEY,
      );

    if (!raw) {
      return [];
    }

    const parsed =
      JSON.parse(raw);

    if (
      !Array.isArray(
        parsed,
      )
    ) {
      return [];
    }

    const now =
      Date.now();

    return parsed
      .filter(
        (
          link,
        ): link is ShareLink =>
          Boolean(
            link &&
              typeof link.id ===
                "string" &&
              typeof link.url ===
                "string" &&
              typeof link.createdAt ===
                "number" &&
              typeof link.expiresAt ===
                "number" &&
              typeof link.resumeId ===
                "string",
          ),
      )
      .filter(
        (link) =>
          link.expiresAt >
          now,
      )
      .sort(
        (a, b) =>
          b.createdAt -
          a.createdAt,
      );
  } catch {
    return [];
  }
}

/**
 * Read only the share links belonging to one resume.
 */
export function readShareLinksForResume(
  resumeId: string,
): ShareLink[] {
  if (!resumeId) {
    return [];
  }

  return readShareLinks().filter(
    (link) =>
      link.resumeId ===
      resumeId,
  );
}

/**
 * Remember a newly-created share link.
 *
 * The newest link is placed first.
 */
export function rememberShareLink(
  link: ShareLink,
): ShareLink[] {
  const links = [
    link,
    ...readShareLinks().filter(
      (existing) =>
        existing.id !==
        link.id,
    ),
  ];

  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify(
        links,
      ),
    );
  } catch {
    /*
     * A full localStorage quota must never
     * prevent the newly-created link from
     * being shown in the current dialog.
     */
  }

  return links;
}

/**
 * Remove one remembered share link.
 */
export function forgetShareLink(
  id: string,
): ShareLink[] {
  const links =
    readShareLinks().filter(
      (link) =>
        link.id !== id,
    );

  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify(
        links,
      ),
    );
  } catch {
    // Ignore localStorage failures.
  }

  return links;
}

/**
 * Return a human-readable remaining lifetime.
 *
 * Examples:
 * - "in 29 days"
 * - "in 4 hours"
 * - "expired"
 */
export function remaining(
  expiresAt: number,
): string {
  const ms =
    expiresAt -
    Date.now();

  if (ms <= 0) {
    return "expired";
  }

  const days =
    Math.round(
      ms /
        86_400_000,
    );

  if (days >= 1) {
    return `in ${days} day${
      days === 1
        ? ""
        : "s"
    }`;
  }

  const hours =
    Math.max(
      1,
      Math.round(
        ms /
          3_600_000,
      ),
    );

  return `in ${hours} hour${
    hours === 1
      ? ""
      : "s"
  }`;
}