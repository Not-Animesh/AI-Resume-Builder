"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { TemplateGalleryPreview } from "@/components/builder/preview/template-gallery-preview";

import { DEFAULT_THEME } from "@/lib/schema/defaults";
import {
  PRESET_IDS,
  buildPreset,
} from "@/lib/schema/presets";

import { useResumeStore } from "@/lib/store/useResumeStore";

const NOTES: Record<
  string,
  {
    best: string;
    detail: string;
  }
> = {
  classic: {
    best: "Experienced professionals",
    detail:
      "A structured layout that gives your experience plenty of room while keeping skills and contact details easy to scan.",
  },

  minimal: {
    best: "Academic & traditional roles",
    detail:
      "A clean single-column design with generous spacing that keeps attention on your experience and writing.",
  },

  modern: {
    best: "Most applications",
    detail:
      "A polished modern layout with a strong visual hierarchy that works well across a wide range of industries.",
  },

  "modern-2col": {
    best: "Technical & dense resumes",
    detail:
      "A two-column structure designed to fit more information without making the resume feel crowded.",
  },

  executive: {
    best: "Senior & leadership roles",
    detail:
      "A restrained professional layout designed to give leadership experience the attention it deserves.",
  },

  creative: {
    best: "Design & marketing",
    detail:
      "A more expressive layout for candidates who want their resume to have personality while remaining professional.",
  },
};

export default function TemplatePage() {
  const router = useRouter();

  const setPreset = useResumeStore(
    (state) => state.setPreset,
  );

  const presets = PRESET_IDS.map((id) =>
    buildPreset(
      id,
      DEFAULT_THEME.colors.accent,
    ),
  );

  const handleUseTemplate = (
    presetId: string,
  ) => {
    setPreset(presetId);
    router.push("/builder/editor");
  };

  return (
    <main className="min-h-full bg-background">
      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <section className="border-b border-border">
        <div className="px-4 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Template Library
              </p>

              <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Browse Templates
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Choose a professional starting point
                and customize every detail inside
                ZenithAI.
              </p>
            </div>

            <p className="shrink-0 text-sm text-muted-foreground">
              {presets.length} templates
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* TEMPLATE GRID */}
      {/* ====================================================== */}

      <section className="px-4 py-7 sm:px-8 lg:px-10">
        <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {presets.map((preset) => {
            const note = NOTES[preset.id];

            const isTwoColumn =
              preset.layout.columns === 2;

            return (
              <article
                key={preset.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
              >
                {/* ================================================= */}
                {/* TEMPLATE PREVIEW */}
                {/* ================================================= */}

                <div className="relative h-[340px] overflow-hidden border-b border-border bg-muted/50">
                  {/* Preview background */}
                  <div className="pointer-events-none absolute inset-0 bg-muted/40" />

                  {/* Actual template */}
                  <div className="absolute inset-x-8 top-6 h-[520px] overflow-hidden rounded-t-md bg-white shadow-xl ring-1 ring-black/10">
                    <TemplateGalleryPreview
                      preset={preset}
                    />
                  </div>

                  {/* Lower fade / crop */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-muted/60 to-transparent" />

                  {/* ================================================= */}
                  {/* TEMPLATE TYPE */}
                  {/* ================================================= */}

                  <div className="absolute left-5 top-5 z-10 rounded-lg border border-border bg-background/95 px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-md">
                    {isTwoColumn
                      ? "Two column"
                      : "One column"}
                  </div>

                  {/* ================================================= */}
                  {/* HOVER ACTION */}
                  {/* ================================================= */}

                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/55 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() =>
                        handleUseTemplate(
                          preset.id,
                        )
                      }
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground shadow-xl transition-all hover:bg-primary/90 hover:shadow-2xl"
                    >
                      Use Template
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* ================================================= */}
                {/* TEMPLATE INFORMATION */}
                {/* ================================================= */}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-xl font-semibold tracking-tight">
                        {preset.name}
                      </h2>

                      <p className="mt-1 text-sm font-medium text-primary">
                        Best for{" "}
                        {note?.best ??
                          "professional applications"}
                      </p>
                    </div>

                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-300 group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary">
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    {note?.detail ??
                      preset.description}
                  </p>

                  <Button
                    type="button"
                    className="mt-6 w-full"
                    onClick={() =>
                      handleUseTemplate(
                        preset.id,
                      )
                    }
                  >
                    Use this template
                    <ArrowUpRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ====================================================== */}
      {/* BOTTOM INFORMATION */}
      {/* ====================================================== */}

      <section className="border-t border-border bg-muted/20 px-4 py-12 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="h-5 w-5" />
          </div>

          <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
            You are never locked into a template
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Your content stays yours. Switch templates
            whenever you want without losing your
            resume content.
          </p>

          <Button
            asChild
            variant="outline"
            className="mt-6"
          >
            <Link href="/builder">
              Back to Dashboard
              <ArrowUpRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}