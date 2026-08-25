"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  FilePlus2,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react";

import { useResumeStore } from "@/lib/store/useResumeStore";

export default function BuilderPage() {
  const hasHydrated = useResumeStore(
    (state) => state._hasHydrated,
  );

  const resumeData = useResumeStore(
    (state) => state.resumeData,
  );

  const [search, setSearch] = useState("");

  /*
   * Keep the dashboard title independent from PersonalInfo fields
   * that may not exist in the resume schema.
   *
   * The screenshot/reference uses "Software Engineer", so we
   * keep that as the resume title for now.
   */
  const resumeTitle = "Software Engineer";

  const fullName =
    resumeData.personalInfo?.fullName?.trim() ||
    "John Doe";

  const matchesSearch = resumeTitle
    .toLowerCase()
    .includes(search.toLowerCase());

  if (!hasHydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex min-w-[300px] flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-2xl">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-muted border-t-primary" />

            <FilePlus2 className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-primary" />
          </div>

          <div className="w-full text-center">
            <h3 className="text-lg font-bold">
              Loading your workspace
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Preparing your resumes...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-background text-foreground">
      <div className="px-4 py-7 sm:px-8 lg:px-10">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            My Resume
          </h1>

          <Link
            href="/builder/editor"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Resume
          </Link>
        </div>

        {/* DIVIDER */}
        <div className="mt-6 h-px w-full bg-border" />

        {/* SEARCH */}
        <div className="mt-5">
          <div className="relative w-full max-w-[400px]">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your resume"
              className="h-11 w-full rounded-xl border border-border bg-muted/60 pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* RESUME GRID */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {/* EXISTING RESUME */}
          {matchesSearch && (
            <Link
              href="/builder/editor"
              className="group block overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl"
            >
              {/* PREVIEW AREA */}
              <div className="relative flex h-[375px] items-start justify-center overflow-hidden bg-muted/20 p-6">
                {/* Dotted background */}
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, currentColor 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                />

                {/* Resume paper preview */}
                <div className="relative h-[500px] w-[355px] origin-top scale-[0.72] overflow-hidden rounded-[2px] bg-white p-7 text-black shadow-lg">
                  {/* Name */}
                  <div className="text-[24px] font-bold leading-none">
                    {fullName}
                  </div>

                  {/* Resume title */}
                  <div className="mt-2 text-[11px] text-gray-500">
                    {resumeTitle}
                  </div>

                  {/* Contact placeholder row */}
                  <div className="mt-3 flex gap-2 text-[8px] text-gray-500">
                    <span>email@example.com</span>
                    <span>•</span>
                    <span>+91 XXXXX XXXXX</span>
                  </div>

                  <div className="mt-5 h-0.5 w-full bg-black" />

                  {/* Summary */}
                  <PreviewSection title="SUMMARY">
                    <div className="h-10 rounded bg-gray-100" />
                  </PreviewSection>

                  {/* Experience */}
                  <PreviewSection title="EXPERIENCE">
                    <div className="space-y-2">
                      <div className="h-2 w-2/3 rounded bg-gray-200" />

                      <div className="h-2 w-full rounded bg-gray-100" />

                      <div className="h-2 w-[90%] rounded bg-gray-100" />

                      <div className="h-2 w-[80%] rounded bg-gray-100" />
                    </div>
                  </PreviewSection>

                  {/* Education */}
                  <PreviewSection title="EDUCATION">
                    <div className="space-y-2">
                      <div className="h-2 w-3/4 rounded bg-gray-200" />

                      <div className="h-2 w-1/2 rounded bg-gray-100" />
                    </div>
                  </PreviewSection>

                  {/* Skills */}
                  <PreviewSection title="SKILLS">
                    <div className="flex flex-wrap gap-1">
                      {[
                        "React",
                        "Next.js",
                        "TypeScript",
                        "Node.js",
                        "Git",
                      ].map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-gray-100 px-2 py-1 text-[7px]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </PreviewSection>
                </div>
              </div>

              {/* CARD FOOTER */}
              <div className="flex items-center justify-between border-t border-border bg-card px-5 py-4">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">
                    {resumeTitle}
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Edited recently
                  </p>
                </div>

                {/* Resume options */}
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Resume options"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </Link>
          )}

          {/* NEW RESUME */}
          <Link
            href="/builder/editor"
            className="group flex h-[475px] items-center justify-center rounded-2xl border border-dashed border-border bg-background transition-all duration-200 hover:border-primary/60 hover:bg-primary/3"
          >
            <div className="flex flex-col items-center justify-center gap-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-card transition-colors group-hover:border-primary/50 group-hover:bg-primary/5">
                <FilePlus2 className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
              </div>

              <span className="text-lg font-medium text-muted-foreground transition-colors group-hover:text-primary">
                New resume
              </span>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-5">
      <div className="mb-2 text-[10px] font-bold tracking-wide">
        {title}
      </div>

      {children}
    </section>
  );
}