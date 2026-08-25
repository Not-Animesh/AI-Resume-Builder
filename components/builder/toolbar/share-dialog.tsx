"use client";

import { Button } from "@/components/ui/button";

import { encryptPayload } from "@/lib/share/crypto";

import {
  DEFAULT_EXPIRY_DAYS,
  EXPIRY_CHOICES,
  expiryLabel,
} from "@/lib/share/limits";

import {
  ShareLink,
  readShareLinksForResume,
  rememberShareLink,
  remaining,
} from "@/lib/share/links";

import { buildPayload } from "@/lib/share/payload";

import { useResumeStore } from "@/lib/store/useResumeStore";

import {
  getActiveResumeId,
} from "@/lib/store/resume-library";

import { cn } from "@/lib/utils";

import {
  Check,
  Copy,
  Link2,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

/**
 * Creates a link that renders this resume read-only.
 *
 * The document is encrypted here, in the browser.
 *
 * The encryption key is placed into the URL fragment:
 *
 *   /r/<id>#k=<key>
 *
 * The fragment is never sent to the server.
 *
 * The server therefore receives only ciphertext + IV.
 */
export function ShareDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  /*
   * These are always read from the currently active
   * resume store.
   *
   * Because the multi-resume system switches the active
   * resume before opening the editor, these values belong
   * to the resume currently being edited.
   */
  const resumeData =
    useResumeStore(
      (state) =>
        state.resumeData,
    );

  const settings =
    useResumeStore(
      (state) =>
        state.settings,
    );

  const doc =
    useResumeStore(
      (state) =>
        state.document,
    );

  const [
    days,
    setDays,
  ] = useState<number>(
    DEFAULT_EXPIRY_DAYS,
  );

  const [
    creating,
    setCreating,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  const [
    created,
    setCreated,
  ] = useState<
    ShareLink | null
  >(null);

  const [
    links,
    setLinks,
  ] = useState<
    ShareLink[]
  >([]);

  const [
    copied,
    setCopied,
  ] = useState<
    string | null
  >(null);

  /*
   * Load links whenever the dialog opens.
   *
   * IMPORTANT:
   *
   * We filter by the active resume ID.
   *
   * Therefore Resume A's links never appear
   * inside Resume B's share dialog.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    const activeResumeId =
      getActiveResumeId();

    if (
      activeResumeId
    ) {
      setLinks(
        readShareLinksForResume(
          activeResumeId,
        ),
      );
    } else {
      setLinks([]);
    }

    setCreated(null);
    setError(null);
    setCopied(null);

    const onKeyDown =
      (
        event: KeyboardEvent,
      ) => {
        if (
          event.key ===
          "Escape"
        ) {
          onClose();
        }
      };

    document.addEventListener(
      "keydown",
      onKeyDown,
      true,
    );

    return () => {
      document.removeEventListener(
        "keydown",
        onKeyDown,
        true,
      );
    };
  }, [
    open,
    onClose,
  ]);

  if (!open) {
    return null;
  }

  /**
   * Create encrypted share link.
   */
  const create =
    async () => {
      if (creating) {
        return;
      }

      setCreating(true);
      setError(null);

      try {
        /*
         * The active resume ID is only local metadata.
         *
         * It is NOT included in the encrypted payload
         * and NOT sent to the share API.
         */
        const activeResumeId =
          getActiveResumeId();

        if (
          !activeResumeId
        ) {
          setError(
            "Could not determine the current resume. Please return to the dashboard and open the resume again.",
          );

          return;
        }

        /*
         * Build the exact same three slices that
         * the current editor uses.
         */
        const payload =
          buildPayload({
            resumeData,
            settings,
            document: doc,
          });

        /*
         * Encryption happens entirely in the browser.
         *
         * The returned key never goes into the API body.
         */
        const {
          ciphertext,
          iv,
          key,
        } =
          await encryptPayload(
            payload,
          );

        /*
         * Send ONLY ciphertext + IV to the server.
         *
         * The encryption key stays in the URL fragment.
         */
        const response =
          await fetch(
            "/api/share",
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  ciphertext,
                  iv,
                  expiresInDays:
                    days,
                }),
            },
          );

        let body:
          | {
              id?: string;
              expiresAt?: number;
              error?: string;
            }
          | null = null;

        try {
          body =
            await response.json();
        } catch {
          body = null;
        }

        if (
          !response.ok
        ) {
          setError(
            body?.error ??
              "Could not create the link.",
          );

          return;
        }

        if (
          !body?.id ||
          typeof body.expiresAt !==
            "number"
        ) {
          setError(
            "The server returned an invalid share link.",
          );

          return;
        }

        /*
         * The key is deliberately placed after #.
         *
         * Example:
         *
         * https://zenithai.app/r/abc123#k=<secret>
         */
        const link: ShareLink =
          {
            id: body.id,

            url:
              `${window.location.origin}` +
              `/r/${body.id}` +
              `#k=${key}`,

            createdAt:
              Date.now(),

            expiresAt:
              body.expiresAt,

            /*
             * Local-only association.
             */
            resumeId:
              activeResumeId,
          };

        /*
         * Save the link locally and refresh the list.
         */
        const updatedLinks =
          rememberShareLink(
            link,
          );

        setLinks(
          updatedLinks.filter(
            (savedLink) =>
              savedLink.resumeId ===
              activeResumeId,
          ),
        );

        setCreated(
          link,
        );
      } catch (
        error
      ) {
        console.error(
          "Failed to create share link:",
          error,
        );

        setError(
          "Could not reach the server. Check your connection.",
        );
      } finally {
        setCreating(
          false,
        );
      }
    };

  /**
   * Copy a share URL.
   */
  const copy =
    async (
      link: ShareLink,
    ) => {
      try {
        await navigator.clipboard.writeText(
          link.url,
        );

        setCopied(
          link.id,
        );

        window.setTimeout(
          () => {
            setCopied(
              null,
            );
          },
          2000,
        );
      } catch {
        setError(
          "Could not copy. Select the link and copy it manually.",
        );
      }
    };

  return (
    <div
      data-editor-only
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      {/* ======================================================
          BACKDROP
      ====================================================== */}

      <button
        type="button"
        aria-label="Close"
        onClick={
          onClose
        }
        className="absolute inset-0 bg-black/50"
      />

      {/* ======================================================
          DIALOG
      ====================================================== */}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share resume"
        className="relative max-h-[90vh] w-full max-w-md overflow-auto rounded-lg border bg-card p-5 shadow-2xl"
      >
        {/* Close button */}

        <button
          type="button"
          onClick={
            onClose
          }
          aria-label="Close"
          className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        {/* ==================================================
            HEADER
        ================================================== */}

        <h2 className="text-base font-semibold">
          Share your resume
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Anyone with the link can
          view and download this resume
          — including your name, email
          address and phone number. Treat
          it like the document itself.
        </p>

        {/* ==================================================
            CREATE LINK
        ================================================== */}

        {!created && (
          <>
            <div className="mt-5">
              <span className="text-xs font-medium">
                Link expires after
              </span>

              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {EXPIRY_CHOICES.map(
                  (
                    choice,
                  ) => (
                    <button
                      key={
                        choice
                      }
                      type="button"
                      onClick={() =>
                        setDays(
                          choice,
                        )
                      }
                      disabled={
                        creating
                      }
                      className={cn(
                        "rounded-md border px-2 py-1.5 text-xs transition-colors",

                        days ===
                          choice
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:bg-muted",

                        creating &&
                          "cursor-not-allowed opacity-60",
                      )}
                    >
                      {expiryLabel(
                        choice,
                      )}
                    </button>
                  ),
                )}
              </div>

              <p className="mt-2 text-[11px] text-muted-foreground">
                After that the copy on
                the server is deleted and
                the link stops working.
              </p>
            </div>

            <Button
              className="mt-4 w-full"
              onClick={
                create
              }
              disabled={
                creating
              }
            >
              {creating ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Link2 className="mr-1.5 h-3.5 w-3.5" />
              )}

              {creating
                ? "Encrypting…"
                : "Create link"}
            </Button>
          </>
        )}

        {/* ==================================================
            CREATED LINK
        ================================================== */}

        {created && (
          <div className="mt-5">
            <span className="text-xs font-medium">
              Your link
            </span>

            <div className="mt-2 flex gap-2">
              <input
                readOnly
                value={
                  created.url
                }
                onFocus={(
                  event,
                ) =>
                  event.currentTarget.select()
                }
                className="min-w-0 flex-1 rounded-md border bg-muted/50 px-2.5 py-1.5 font-mono text-[11px]"
              />

              <Button
                size="sm"
                onClick={() =>
                  copy(
                    created,
                  )
                }
              >
                {copied ===
                created.id ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="mt-2 h-7 w-full text-xs"
              onClick={() =>
                setCreated(
                  null,
                )
              }
            >
              Create another link
            </Button>
          </div>
        )}

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        )}

        {/* ==================================================
            SECURITY INFORMATION
        ================================================== */}

        <div className="mt-5 flex gap-2 rounded-md bg-muted/50 p-3">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Your resume is encrypted
            on this device before it is
            uploaded. The key stays in
            the link, after the{" "}
            <code>#</code>, which browsers
            never send to a server — so we
            hold a file we cannot read.
            Anyone you give the link to
            can read it.
          </p>
        </div>

        {/* ==================================================
            EXISTING LINKS FOR THIS RESUME
        ================================================== */}

        {links.length >
          0 && (
            <div className="mt-5 border-t pt-4">
              <span className="text-xs font-medium">
                Links from this resume
              </span>

              <ul className="mt-2 space-y-1.5">
                {links.map(
                  (
                    link,
                  ) => (
                    <li
                      key={
                        link.id
                      }
                      className="flex items-center gap-2 text-[11px]"
                    >
                      <span className="min-w-0 flex-1 truncate font-mono text-muted-foreground">
                        /r/
                        {
                          link.id
                        }
                      </span>

                      <span className="shrink-0 text-muted-foreground">
                        expires{" "}
                        {remaining(
                          link.expiresAt,
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          copy(
                            link,
                          )
                        }
                        className="shrink-0 rounded p-1 hover:bg-muted"
                        aria-label="Copy link"
                      >
                        {copied ===
                        link.id ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}
      </div>
    </div>
  );
}