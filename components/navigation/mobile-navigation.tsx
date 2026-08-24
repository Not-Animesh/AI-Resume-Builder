"use client";

import { useTheme } from "next-themes";
import {
  DocumentTextIcon,
  HomeIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { useMounted } from "@/hooks/useMounted";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getLandingSectionFromHash,
  getLandingSectionFromHref,
  LANDING_SECTION_IDS,
  type LandingSectionId,
  setLandingUrlForSection,
} from "@/lib/landing-navigation";
import { scrollToSection } from "@/lib/scroll";

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    icon: HomeIcon,
    label: "Home",
  },
  {
    href: "/#features",
    icon: SparklesIcon,
    label: "Features",
  },
  {
    href: "/templates",
    icon: DocumentTextIcon,
    label: "Templates",
  },
  {
    href: "/builder",
    icon: DocumentTextIcon,
    label: "Builder",
  },
];

export const MobileNavigation = () => {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const pathname = usePathname();

  const onLandingPage = pathname === "/";

  const scrollSpySection = useScrollSpy(
    LANDING_SECTION_IDS,
    mounted && onLandingPage,
  ) as LandingSectionId;

  const [activeSection, setActiveSection] =
    useState<LandingSectionId>("home");

  useEffect(() => {
    if (!onLandingPage) return;

    const updateFromHash = () => {
      setActiveSection(
        getLandingSectionFromHash(window.location.hash),
      );
    };

    updateFromHash();

    window.addEventListener("hashchange", updateFromHash);

    return () => {
      window.removeEventListener("hashchange", updateFromHash);
    };
  }, [onLandingPage]);

  useEffect(() => {
    if (!onLandingPage) return;

    if (scrollSpySection !== activeSection) {
      setActiveSection(scrollSpySection);
    }
  }, [activeSection, onLandingPage, scrollSpySection]);

  useEffect(() => {
    if (!onLandingPage) return;

    setLandingUrlForSection(activeSection);
  }, [activeSection, onLandingPage]);

  if (!mounted) return null;

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!onLandingPage) return;

    const section = getLandingSectionFromHref(href);

    if (!section) return;

    e.preventDefault();

    setActiveSection(section);
    setLandingUrlForSection(section);
    scrollToSection(section);
  };

  const isActive = (href: string) => {
    const section = getLandingSectionFromHref(href);

    if (onLandingPage && section) {
      return activeSection === section;
    }

    if (href === "/templates") {
      return pathname === "/templates";
    }

    if (href === "/builder") {
      return pathname === "/builder";
    }

    return pathname === href;
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 md:hidden">
      <motion.nav
        aria-label="Mobile navigation"
        initial={{
          opacity: 0,
          y: 30,
          scale: 0.92,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="
          pointer-events-auto
          mx-auto
          flex
          h-[68px]
          w-fit
          items-center
          gap-1.5
          rounded-2xl
          border
          border-border/80
          bg-card/90
          px-2.5
          shadow-[0_14px_45px_-15px_rgba(0,0,0,0.3)]
          backdrop-blur-2xl
          dark:shadow-[0_14px_45px_-15px_rgba(0,0,0,0.7)]
        "
      >
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="group relative flex h-12 w-12 items-center justify-center"
            >
              {/* Animated active background */}
              {active && (
                <motion.span
                  layoutId="mobile-nav-active"
                  className="
                    absolute
                    inset-0
                    rounded-xl
                    bg-primary/12
                  "
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 35,
                    mass: 0.7,
                  }}
                />
              )}

              {/* Hover background */}
              {!active && (
                <motion.span
                  className="
                    absolute
                    inset-0
                    rounded-xl
                    bg-muted
                  "
                  initial={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                  whileHover={{
                    opacity: 1,
                    scale: 1,
                  }}
                  transition={{
                    duration: 0.18,
                  }}
                />
              )}

              {/* Icon animation */}
              <motion.div
                className="relative z-10"
                animate={{
                  scale: active ? 1.08 : 1,
                  y: active ? -1 : 0,
                }}
                whileHover={{
                  scale: 1.12,
                  y: -1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 25,
                }}
              >
                <Icon
                  className={`
                    h-5 w-5
                    transition-colors
                    duration-200
                    ${
                      active
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    }
                  `}
                />
              </motion.div>




            </Link>
          );
        })}

        {/* Separator */}
        <motion.div
          initial={{
            opacity: 0,
            scaleY: 0.5,
          }}
          animate={{
            opacity: 1,
            scaleY: 1,
          }}
          transition={{
            delay: 0.2,
            duration: 0.25,
          }}
          aria-hidden="true"
          className="mx-1 h-8 w-px bg-border"
        />

        {/* Theme toggle */}
        <motion.button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          whileHover={{
            scale: 1.06,
          }}
          whileTap={{
            scale: 0.92,
          }}
          className="
            group
            relative
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
          "
        >
          <motion.span
            className="
              absolute
              inset-0
              rounded-xl
              bg-muted
            "
            initial={{
              opacity: 0,
            }}
            whileHover={{
              opacity: 1,
            }}
          />

          <motion.div
            key={theme}
            initial={{
              opacity: 0,
              rotate: -90,
              scale: 0.6,
            }}
            animate={{
              opacity: 1,
              rotate: 0,
              scale: 1,
            }}
            transition={{
              duration: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10"
          >
            {theme === "dark" ? (
              <SunIcon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
            ) : (
              <MoonIcon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
            )}
          </motion.div>
        </motion.button>
      </motion.nav>
    </div>
  );
};