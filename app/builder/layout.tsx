"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PanelLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { LeftSidebar } from "@/components/builder/left-sidebar/left-sidebar";

interface BuilderLayoutProps {
  children: ReactNode;
}

export default function BuilderLayout({
  children,
}: BuilderLayoutProps) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isTemplate = pathname.startsWith(
    "/builder/template",
  );

  const isEditor = pathname.startsWith(
    "/builder/editor",
  );

  /*
   * ============================================================
   * EDITOR
   * ============================================================
   *
   * /builder/editor already owns:
   *
   * - BuilderToolbar
   * - LeftSidebar
   * - Resume canvas
   *
   * Therefore BuilderLayout MUST NOT add another dashboard shell.
   */
  if (isEditor) {
    return <>{children}</>;
  }

  /*
   * ============================================================
   * DASHBOARD / TEMPLATE SHARED SHELL
   * ============================================================
   *
   * IMPORTANT:
   *
   * We use the SAME LeftSidebar component that the editor uses.
   *
   * This means:
   *
   * + button        -> works
   * Resume click    -> works
   * Three dots      -> works
   * Rename          -> works
   * Duplicate       -> works
   * Delete          -> works
   * Edited time     -> works
   *
   * We do NOT create a second fake resume list here.
   */
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* ========================================================
          MAIN APPLICATION AREA
          ======================================================== */}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ======================================================
            TOP NAVBAR

            This is ABOVE the sidebar.

            The sidebar therefore starts BELOW the navbar,
            exactly like the editor.
        ====================================================== */}

        <header className="flex h-14 shrink-0 items-center border-b border-border bg-background px-4">
          <div className="flex min-w-0 items-center">
            {/* BRAND */}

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

            {/* DIVIDER */}

            <div className="mr-4 h-5 w-px bg-border" />

            {/* SIDEBAR TOGGLE */}

            <button
              type="button"
              onClick={() =>
                setSidebarOpen(
                  (current) => !current,
                )
              }
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            {/* BREADCRUMB */}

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
                {isTemplate
                  ? "Browse Template"
                  : "Dashboard"}
              </span>
            </nav>
          </div>
        </header>

        {/* ======================================================
            BELOW NAVBAR

            THIS IS THE IMPORTANT PART.

            LeftSidebar is now placed here, not inside the
            navbar and not as a duplicate fake sidebar.
        ====================================================== */}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* ====================================================
              REAL WORKING LEFT SIDEBAR

              This is the exact LeftSidebar component used by
              the editor.

              DO NOT replace this with another resume list.
          ==================================================== */}

          <LeftSidebar open={sidebarOpen} />

          {/* ====================================================
              PAGE CONTENT
          ==================================================== */}

          <main
            className={cn(
              "min-w-0 flex-1 overflow-auto",
              "bg-background",
            )}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}