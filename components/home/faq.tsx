"use client";

import { JsonLd } from "@/components/json-ld";
import { SITE, faqJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
import { useId, useState } from "react";

export const FAQS = [
  {
    question: "What is ZenithAI?",
    answer:
      "ZenithAI is a resume builder that combines a visual resume editor with focused AI assistance. You can create, edit, style and export your resume while using AI to improve sections such as your summary, experience, projects and achievements.",
  },
  {
    question: "Does ZenithAI write my resume for me?",
    answer:
      "No. ZenithAI is designed to improve what you provide rather than replace your experience. You remain in control of your content, while the AI helps make your writing clearer, more polished and more professional.",
  },
  {
    question: "Can the AI invent information about me?",
    answer:
      "ZenithAI's improvement actions are designed to preserve the information already present in your resume. They should not add unsupported companies, qualifications, skills, achievements or experience.",
  },
  {
    question: "Do I need an account to build a resume?",
    answer:
      "The builder is designed to let you start creating your resume without an account. Your exact experience may depend on which online features are enabled in the current version of ZenithAI.",
  },
  {
    question: "Is my resume data private?",
    answer:
      "Privacy is a core design goal of ZenithAI. The builder is designed to minimize unnecessary collection of your resume information. Always check the current privacy policy before entering sensitive information or using any AI-powered feature.",
  },
  {
    question: "Can I change my template after creating my resume?",
    answer:
      "Yes. Your content and your template are separate. You can switch between available templates and continue editing your resume without having to rewrite everything from scratch.",
  },
  {
    question: "Will my PDF look like the resume I see in the builder?",
    answer:
      "ZenithAI is built around a live document preview so you can see the structure of your resume while editing it. The goal is for the exported PDF to closely match the document you see in the builder.",
  },
  {
    question: "Are the templates ATS-friendly?",
    answer:
      "The templates are designed with readable structure and selectable text in mind. However, no resume template can guarantee perfect ATS parsing because different applicant tracking systems process layouts differently.",
  },
  {
    question: "Can I customize the resume design?",
    answer:
      "Yes. Depending on the template, you can customize things such as colours, fonts, spacing, columns, section order and visibility. The template is a starting point, not a permanent design.",
  },
  {
    question: "Will ZenithAI always be free?",
    answer:
      "The current builder may be available to use for free. In the future, ZenithAI may introduce paid features or plans as the product evolves. Any paid features will be clearly presented before you are charged.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-border/70 bg-muted/20 py-20 sm:py-28"
    >
      <JsonLd data={faqJsonLd(FAQS)} />

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold tracking-[0.16em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            FAQ
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Questions before you start?
          </h2>

          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            A few things worth knowing about ZenithAI before you build your
            resume.
          </p>
        </motion.div>

        {/* FAQ list */}
        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {FAQS.map((faq, index) => {
            const expanded = open === index;

            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;

            return (
              <motion.div
                key={faq.question}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.035, 0.3),
                }}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-card transition-all duration-200",
                  expanded
                    ? "border-primary/30 shadow-sm"
                    : "border-border hover:border-primary/20",
                )}
              >
                <h3>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : index)}
                    className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                        expanded
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {index + 1}
                    </span>

                    <span className="flex-1 text-sm font-semibold leading-6 text-foreground sm:text-[15px]">
                      {faq.question}
                    </span>

                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                        expanded
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      <Plus
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          expanded && "rotate-45",
                        )}
                      />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      key="panel"
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-6 pl-16 pr-6 sm:px-6 sm:pb-6 sm:pl-[4.25rem]">
                        <p className="text-sm leading-7 text-muted-foreground">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom help card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-between gap-5 rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:flex-row sm:text-left"
        >
          <div>
            <p className="font-semibold">Still have a question?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the project documentation or start building and explore it
              yourself.
            </p>
          </div>

          <a
            href={`${SITE.repo}/issues`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary/30 hover:bg-primary/5"
          >
            Ask a question
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}