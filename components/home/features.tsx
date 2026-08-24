"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Layout,
  Lock,
  Palette,
  Sparkles,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: <Sparkles className="h-6 w-6" />,
    eyebrow: "AI IMPROVEMENT",
    title: "Turn rough writing into resume-ready content",
    description:
      "ZenithAI improves summaries, experience, projects, and achievements while keeping your original facts intact.",
    before: "Made a website using React and worked with the team.",
    after:
      "Developed web applications using React while collaborating with the development team.",
    featured: true,
  },
  {
    icon: <Zap className="h-6 w-6" />,
    eyebrow: "SMART & FOCUSED",
    title: "AI that stays on the task",
    description:
      "Each AI action is designed for one specific resume task instead of giving you unrelated answers.",
  },
  {
    icon: <Layout className="h-6 w-6" />,
    eyebrow: "ATS READY",
    title: "Professional, readable structure",
    description:
      "Create clean resume content designed to remain easy for recruiters and applicant tracking systems to read.",
  },
  {
    icon: <CheckCircle2 className="h-6 w-6" />,
    eyebrow: "LIVE EDITING",
    title: "See your changes instantly",
    description:
      "Edit your resume directly in the builder and see the document update in real time.",
  },
  {
    icon: <Download className="h-6 w-6" />,
    eyebrow: "EXPORT",
    title: "Ready when you are",
    description:
      "Export your finished resume as a polished PDF when your content and design are ready.",
  },
  {
    icon: <Lock className="h-6 w-6" />,
    eyebrow: "PRIVACY FIRST",
    title: "Your resume stays yours",
    description:
      "Build and edit your resume without requiring an account or unnecessary personal-data collection.",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-y border-border/70 bg-muted/40 py-20 sm:py-28"
    >
      {/* Soft background decoration */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="container relative z-10 mx-auto px-4 md:px-6">
        {/* Section heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold tracking-[0.18em] text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            BUILT FOR BETTER RESUMES
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl"
          >
            Everything you need to{" "}
            <span className="text-primary">build a better resume</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg"
          >
            Powerful editing, focused AI assistance, professional formatting,
            and reliable export — all in one resume builder.
          </motion.p>
        </div>

        {/* Feature grid */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const isFeatured = feature.featured;
            const isPrivacy = feature.eyebrow === "PRIVACY FIRST";

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                }}
                className={[
                  "group relative overflow-hidden rounded-2xl",
                  "border border-border/80",
                  "bg-card",
                  "shadow-[0_8px_30px_rgb(15_38_59_/_0.06)]",
                  "transition-all duration-300",
                  "hover:-translate-y-1",
                  "hover:border-primary/30",
                  "hover:shadow-[0_16px_40px_rgb(15_38_59_/_0.10)]",
                  isFeatured
                    ? "md:col-span-2 lg:col-span-2 min-h-[340px]"
                    : "",
                  isPrivacy ? "md:col-span-2 lg:col-span-3" : "",
                ].join(" ")}
              >
                {/* Featured card accent */}
                {isFeatured && (
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-transparent" />
                )}

                <div
                  className={[
                    "relative flex h-full flex-col p-6 sm:p-7",
                    isFeatured ? "lg:p-8" : "",
                    isPrivacy
                      ? "sm:flex-row sm:items-center sm:gap-8 lg:px-8"
                      : "",
                  ].join(" ")}
                >
                  {/* Icon */}
                  <div
                    className={[
                      "mb-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                      "border border-primary/15",
                      "bg-primary/10",
                      "text-primary",
                      "transition-transform duration-300",
                      "group-hover:scale-105",
                      isPrivacy ? "sm:mb-0" : "",
                    ].join(" ")}
                  >
                    {feature.icon}
                  </div>

                  <div className={isPrivacy ? "flex-1" : ""}>
                    {/* Eyebrow */}
                    <div className="mb-3 text-[10px] font-bold tracking-[0.22em] text-primary">
                      {feature.eyebrow}
                    </div>

                    {/* Title */}
                    <h3
                      className={[
                        "font-semibold tracking-tight text-foreground",
                        isFeatured
                          ? "text-2xl sm:text-3xl"
                          : "text-xl",
                      ].join(" ")}
                    >
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p
                      className={[
                        "mt-3 leading-7 text-muted-foreground",
                        isFeatured
                          ? "max-w-2xl text-base"
                          : "text-sm",
                      ].join(" ")}
                    >
                      {feature.description}
                    </p>

                    {/* Before / After example */}
                    {isFeatured && feature.before && feature.after && (
                      <div className="mt-7 grid gap-3 sm:grid-cols-2">
                        {/* Before */}
                        <div className="rounded-xl border border-border bg-background/80 p-4">
                          <div className="mb-2 text-[9px] font-bold tracking-[0.2em] text-muted-foreground">
                            BEFORE
                          </div>

                          <p className="text-sm leading-6 text-muted-foreground">
                            {feature.before}
                          </p>
                        </div>

                        {/* After */}
                        <div className="relative rounded-xl border border-primary/20 bg-primary/[0.06] p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-bold tracking-[0.2em] text-primary">
                            <Sparkles className="h-3 w-3" />
                            ZENITHAI
                          </div>

                          <p className="text-sm font-medium leading-6 text-foreground">
                            {feature.after}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hover accent */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}