"use client";

import { Button } from "@/components/shared/button";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function CTA() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="relative isolate overflow-hidden rounded-[2rem] bg-[#0B1B2B]"
        >
          {/* Main atmospheric gradient */}
          <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_50%_115%,#4B6B7C_0%,#1B263B_38%,#0B1B2B_72%)]" />

          {/* Top-left light */}
          <div className="absolute -left-24 -top-40 -z-10 h-[420px] w-[520px] rounded-full bg-[#98B4C7]/45 blur-[100px]" />

          {/* Top-right light */}
          <div className="absolute -right-20 -top-32 -z-10 h-[360px] w-[420px] rounded-full bg-[#4B6B7C]/55 blur-[90px]" />

          {/* Center glow */}
          <div className="absolute left-1/2 top-1/2 -z-10 h-[260px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3D5A80]/30 blur-[100px]" />

          {/* Bottom glow */}
          <div className="absolute -bottom-40 left-1/2 -z-10 h-[320px] w-[700px] -translate-x-1/2 rounded-full bg-[#98B4C7]/20 blur-[110px]" />

          {/* Very subtle noise-like overlay */}
          <div className="absolute inset-0 -z-10 bg-white/[0.015]" />

          {/* Content */}
          <div className="relative flex min-h-[380px] flex-col items-center justify-center px-6 py-20 text-center sm:min-h-[430px] sm:px-10 sm:py-24">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl"
            >
              Your experience deserves
              <span className="block text-[#BFD3E2]">
                better presentation.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-5 max-w-xl text-sm leading-6 text-[#D8E6F2]/75 sm:text-base"
            >
              Turn your experience into a polished resume with a powerful
              editor, focused AI assistance, and professional templates.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-8"
            >
              <Button
                size="lg"
                asChild
                className="h-12 rounded-lg bg-white px-7 text-sm font-semibold text-[#0B1B2B] shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 hover:bg-[#F4F7FA] hover:shadow-[0_12px_35px_rgba(0,0,0,0.3)]"
              >
                <Link href="/builder">
                  Start building
                  <ArrowUpRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.35 }}
              className="mt-5 text-xs text-[#D8E6F2]/45"
            >
              Build it. Refine it. Make it yours.
            </motion.p>
          </div>

          {/* Soft edge highlights */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/15" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/5" />
        </motion.div>
      </div>
    </section>
  );
}