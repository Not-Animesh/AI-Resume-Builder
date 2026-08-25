"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  FileText,
  LayoutTemplate,
  PanelLeft,
  Plus,
  Settings,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useResumeStore } from "@/lib/store/useResumeStore";

interface BuilderLayoutProps {
  children: React.ReactNode;
}

export default function BuilderLayout({
  children,
}: BuilderLayoutProps) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const resumeData = useResumeStore(
    (state) => state.resumeData,
  );

  const resumeName =
    resumeData.personalInfo.fullName?.trim() ||
    "My Resume";

  const isDashboard = pathname === "/builder";
  const isTemplate = pathname.startsWith("/builder/template");
  const isEditor = pathname.startsWith("/builder/editor");

  /*
   * The editor already has its own BuilderToolbar
   * and LeftSidebar inside ResumePreview.
   *
   * Therefore, do not add the dashboard shell around
   * the editor or it will create duplicate navigation.
   */
  if (isEditor) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* ========================================================= */}
      {/* LEFT SIDEBAR */}
      {/* ========================================================= */}

      <aside
        className={cn(
          "shrink-0 border-r border-border bg-background transition-[width] duration-300 ease-out",
          sidebarOpen
            ? "w-64"
            : "w-0 overflow-hidden border-r-0",
        )}
      >
        <div className="flex h-full w-64 flex-col">
          {/* BRAND */}
          <div className="flex h-14 items-center border-b border-border px-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md px-1 py-1 transition-opacity hover:opacity-80"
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
          </div>

          {/* NAVIGATION */}
          <div className="flex-1 overflow-y-auto px-3 py-5">
            {/* PLATFORM */}
            <div>
              <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Platform
              </p>

              <nav className="space-y-1">
                {/* Dashboard */}
                <Link
                  href="/builder"
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                    isDashboard
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <PanelLeft className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>

                {/* Browse Template */}
                <Link
                  href="/builder/template"
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                    isTemplate
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <LayoutTemplate className="h-4 w-4" />
                  <span>Browse Template</span>
                </Link>
              </nav>
            </div>

            {/* MY RESUME */}
            <div className="mt-8">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  My Resume
                </p>

                <Link
                  href="/builder/editor"
                  title="Create new resume"
                  aria-label="Create new resume"
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                href="/builder/editor"
                className="block rounded-lg bg-muted/70 transition-colors hover:bg-muted"
              >
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-primary" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {resumeName}
                    </p>

                    <p className="text-[11px] text-muted-foreground">
                      Current resume
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* SETTINGS */}
          <div className="border-t border-border p-3">
            <Link
              href="/builder"
              className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MAIN AREA */}
      {/* ========================================================= */}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ======================================================= */}
        {/* TOP NAVBAR */}
        {/* ======================================================= */}

        <header className="flex h-14 shrink-0 items-center border-b border-border bg-background px-4">
          <div className="flex min-w-0 items-center">
            {/* SIDEBAR TOGGLE */}
            <button
              type="button"
              onClick={() =>
                setSidebarOpen((current) => !current)
              }
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            {/* BREADCRUMB */}

            {isTemplate ? (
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

                <span className="font-semibold text-foreground">
                  Browse Template
                </span>
              </nav>
            ) : (
              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 items-center text-sm"
              >
                <span className="font-semibold text-foreground">
                  Dashboard
                </span>
              </nav>
            )}
          </div>
        </header>

        {/* ======================================================= */}
        {/* PAGE CONTENT */}
        {/* ======================================================= */}

        <main className="min-h-0 flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}