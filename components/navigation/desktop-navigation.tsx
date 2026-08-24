"use client";

import { useTheme } from "next-themes";
import {
  MoonIcon,
  SunIcon,
  HomeIcon,
  SparklesIcon,
  DocumentTextIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { motion } from "framer-motion";

import { useMounted } from "@/hooks/useMounted";
import { useScrollSpy } from "@/hooks/useScrollSpy";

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
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Home",
    icon: HomeIcon,
  },
  {
    href: "/#features",
    label: "Features",
    icon: SparklesIcon,
  },
  {
    href: "/templates",
    label: "Templates",
    icon: DocumentTextIcon,
  },
  {
    href: "/#faq",
    label: "FAQ",
    icon: SparklesIcon,
  },
  {
    href: "/builder",
    label: "Builder",
    icon: WrenchScrewdriverIcon,
  },
];

export const DesktopNavigation = () => {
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

  /*
   * Read the URL hash when the page loads or changes.
   */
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

  /*
   * Update active navigation item while scrolling.
   */
  useEffect(() => {
    if (!onLandingPage) return;

    if (scrollSpySection !== activeSection) {
      setActiveSection(scrollSpySection);
    }
  }, [activeSection, onLandingPage, scrollSpySection]);

  /*
   * Keep the URL synchronized with the active section.
   */
  useEffect(() => {
    if (!onLandingPage) return;

    setLandingUrlForSection(activeSection);
  }, [activeSection, onLandingPage]);

  if (!mounted) {
    return null;
  }

  /*
   * Landing-page section navigation.
   */
  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!onLandingPage) return;

    const section = getLandingSectionFromHref(href);

    if (!section) {
      return;
    }

    event.preventDefault();

    setActiveSection(section);
    setLandingUrlForSection(section);
    scrollToSection(section);
  };

  /*
   * Determine whether a navigation item is active.
   */
  const isActive = (item: NavItem) => {
    const section = getLandingSectionFromHref(item.href);

    if (onLandingPage && section) {
      return activeSection === section;
    }

    if (item.href === "/templates") {
      return pathname === "/templates";
    }

    if (item.href === "/builder") {
      return pathname === "/builder";
    }

    return pathname === item.href;
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <motion.nav
      aria-label="Main navigation"
      initial={{
        opacity: 0,
        y: -20,
        scale: 0.96,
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
        fixed
        left-1/2
        top-5
        z-50
        hidden
        -translate-x-1/2
        items-center
        gap-1
        rounded-2xl
        border
        border-border/80
        bg-card/90
        p-1.5
        shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)]
        backdrop-blur-2xl
        dark:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.65)]
        md:flex
      "
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={(event) =>
              handleNavClick(event, item.href)
            }
            aria-current={active ? "page" : undefined}
            className="
              group
              relative
              flex
              h-10
              items-center
              gap-2
              rounded-xl
              px-4
              text-sm
              font-medium
            "
          >
            {/* Animated active background */}
            {active && (
              <motion.span
                layoutId="desktop-nav-active"
                className="
                  absolute
                  inset-0
                  rounded-xl
                  bg-primary
                  shadow-sm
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
                  scale: 0.92,
                }}
                whileHover={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.15,
                }}
              />
            )}

            {/* Icon */}
            <motion.div
              className="relative z-10"
              animate={{
                scale: active ? 1.05 : 1,
              }}
              whileHover={{
                scale: 1.1,
              }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 25,
              }}
            >
              <Icon
                className={`
                  h-4.5
                  w-4.5
                  transition-colors
                  duration-200
                  ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  }
                `}
              />
            </motion.div>

            {/* Label */}
            <span
              className={`
                relative
                z-10
                transition-colors
                duration-200
                ${
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground group-hover:text-foreground"
                }
              `}
            >
              {item.label}
            </span>
          </Link>
        );
      })}

      {/* Separator */}
      <motion.div
        aria-hidden="true"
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
        className="mx-1 h-7 w-px bg-border"
      />

      {/* Theme toggle */}
      <motion.button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
        }
        whileHover={{
          scale: 1.05,
        }}
        whileTap={{
          scale: 0.92,
        }}
        className="
          group
          relative
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
        "
      >
        {/* Hover background */}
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

        {/* Animated theme icon */}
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
  );
};