export const SECTIONS = [
  "home",
  "experience",
  "projects",
  "testimonials",
  "contact",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export function scrollToSection(id: string) {
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}
