"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useStore } from "zustand";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ShareDialog } from "./share-dialog";
import { SaveStatus } from "./save-status";

import {
  Download,
  FileText,
  Moon,
  MoreHorizontal,
  PanelLeft,
  Printer,
  Redo2,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sun,
  Undo2,
} from "lucide-react";

import {
  resumeStore,
  useResumeStore,
} from "@/lib/store/useResumeStore";

interface BuilderToolbarProps {
  onPrint: () => void;
  onDownload: () => void;
  onDownloadAts: () => void;
  onOpenPanel: () => void;
  pageCount: number;
  isDownloading: boolean;
  onToggleSidebar?: () => void;
}

export function BuilderToolbar({
  onPrint,
  onDownload,
  onDownloadAts,
  onOpenPanel,
  pageCount,
  isDownloading,
  onToggleSidebar,
}: BuilderToolbarProps) {
  const resetResume = useResumeStore((s) => s.resetResume);

  const { theme, setTheme } = useTheme();

  const [confirmReset, setConfirmReset] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const { undo, redo, pastStates, futureStates } = useStore(
    resumeStore().temporal,
  );

  const canUndo = pastStates.length > 0;
  const canRedo = futureStates.length > 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;

      if (
        target &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA")
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();

        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [undo, redo]);

  return (
    <>
      <header
        data-editor-only
        className="sticky top-0 z-40 flex h-14 items-center border-b border-border bg-background px-4"
      >
        {/* LEFT */}
        <div className="flex min-w-0 items-center">
          {/* ZenithAI */}
          <Link
            href="/"
            className="mr-7 flex shrink-0 items-center gap-2.5 rounded-md px-1 py-1 transition-opacity hover:opacity-80"
            aria-label="ZenithAI Home"
          >
            <Image
              src="/icon.png"
              alt="ZenithAI"
              width={28}
              height={28}
              className="h-7 w-7 rounded-md"
              priority
            />

            <span className="text-[15px] font-semibold tracking-tight">
              ZenithAI
            </span>
          </Link>

          {/* Divider */}
          <div className="mr-4 h-5 w-px bg-border" />

          {/* Sidebar Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleSidebar}
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
            className="mr-2 shrink-0"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>

          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            <Link
              href="/builder"
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Dashboard
            </Link>

            <span
              aria-hidden="true"
              className="text-lg leading-none text-muted-foreground/50"
            >
              ›
            </span>

            <span className="truncate font-semibold text-foreground">
              Editor
            </span>
          </nav>
        </div>

        {/* RIGHT */}
        <div className="ml-auto flex items-center gap-1.5">
          {/* Page count + save state */}
          <div className="hidden items-center gap-3 sm:flex">
            <span className="text-xs text-muted-foreground">
              {pageCount} {pageCount === 1 ? "page" : "pages"}
            </span>

            <SaveStatus />
          </div>

          {/* Mobile Inspector */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            title="Open editor controls"
            aria-label="Open editor controls"
            onClick={onOpenPanel}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>

          {/* Share */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => setShareOpen(true)}
          >
            <Share2 className="h-3.5 w-3.5 sm:mr-1.5" />

            <span className="hidden sm:inline">
              Share
            </span>
          </Button>

          {/* Download */}
          <Button
            type="button"
            size="sm"
            className="h-9"
            onClick={onDownload}
            disabled={isDownloading}
          >
            <Download className="h-3.5 w-3.5 sm:mr-1.5" />

            <span className="hidden sm:inline">
              Download
            </span>
          </Button>

          {/* More */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                title="More options"
                aria-label="More options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-56"
            >
              {/* Undo */}
              <DropdownMenuItem
                disabled={!canUndo}
                onClick={() => undo()}
              >
                <Undo2 className="h-4 w-4" />
                Undo
              </DropdownMenuItem>

              {/* Redo */}
              <DropdownMenuItem
                disabled={!canRedo}
                onClick={() => redo()}
              >
                <Redo2 className="h-4 w-4" />
                Redo
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Print */}
              <DropdownMenuItem onClick={onPrint}>
                <Printer className="h-4 w-4" />
                Print
              </DropdownMenuItem>

              {/* ATS */}
              <DropdownMenuItem onClick={onDownloadAts}>
                <FileText className="h-4 w-4" />
                Export ATS text
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Theme */}
              <DropdownMenuItem
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}

                {theme === "dark"
                  ? "Light mode"
                  : "Dark mode"}
              </DropdownMenuItem>

              {/* Dashboard */}
              <DropdownMenuItem asChild>
                <Link href="/builder">
                  <PanelLeft className="h-4 w-4" />
                  Back to dashboard
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Reset */}
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="h-4 w-4" />
                Start over
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Share */}
      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
      />

      {/* Reset Confirmation */}
      <ConfirmDialog
        open={confirmReset}
        title="Start over?"
        description="This replaces everything with the sample resume. Your current content cannot be recovered."
        confirmLabel="Start over"
        destructive
        onConfirm={() => {
          resetResume();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}