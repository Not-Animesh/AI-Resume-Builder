"use client";

import Link from "next/link";
import { Github, Linkedin, Twitter } from "lucide-react";

const footerLinks = [
  {
    title: "Product",
    links: [
      { label: "Builder", href: "/builder" },
      { label: "Templates", href: "/templates" },
      { label: "Features", href: "/#features" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Create a resume", href: "/builder" },
      { label: "Browse templates", href: "/templates" },
      { label: "AI resume tools", href: "/#features" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "Cookie policy", href: "/cookies" },
    ],
  },
];

const socialLinks = [
  {
    icon: Github,
    href: "https://github.com/Not-Animesh",
    label: "GitHub",
  },
  {
    icon: Twitter,
    href: "https://x.com/not_animesh_",
    label: "X",
  },
  {
    icon: Linkedin,
    href: "https://www.linkedin.com/in/not-animesh/",
    label: "LinkedIn",
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="container mx-auto px-4 py-12 md:px-6 md:py-16">
        {/* Main footer */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center text-xl font-bold tracking-tight"
            >
              <span className="text-primary">Zenith</span>
              <span className="text-foreground">AI</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              A modern resume builder that helps you turn your experience into
              polished, professional resume content.
            </p>

            {/* Socials */}
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-foreground">
                {section.title}
              </h3>

              <ul className="mt-4 space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} ZenithAI. All rights reserved.
          </p>

          <p>
            Built with{" "}
            <span className="text-primary" aria-label="love">
              ♥
            </span>{" "}
            for better resumes.
          </p>
        </div>
      </div>
    </footer>
  );
}