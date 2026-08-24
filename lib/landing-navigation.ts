export const LANDING_SECTION_IDS = [
  "home",
  "features",
  "faq",
] as const;

export type LandingSectionId =
  (typeof LANDING_SECTION_IDS)[number];

const HREF_TO_SECTION: Record<string, LandingSectionId> = {
  "/": "home",
  "/#features": "features",
  "/#faq": "faq",
};

const SECTION_TO_HASH: Record<LandingSectionId, string> = {
  home: "",
  features: "#features",
  faq: "#faq",
};

export const getLandingSectionFromHash = (
  hash: string,
): LandingSectionId => {
  if (hash === "#features") {
    return "features";
  }

  if (hash === "#faq") {
    return "faq";
  }

  return "home";
};

export const getLandingSectionFromHref = (
  href: string,
): LandingSectionId | null => {
  return HREF_TO_SECTION[href] ?? null;
};

export const setLandingUrlForSection = (
  section: LandingSectionId,
) => {
  if (window.location.pathname !== "/") {
    return;
  }

  const hash = SECTION_TO_HASH[section];

  if (section === "home") {
    if (!window.location.hash) {
      return;
    }

    window.history.replaceState(null, "", "/");
    return;
  }

  if (window.location.hash === hash) {
    return;
  }

  window.history.replaceState(null, "", `/${hash}`);
};

export const getLandingSectionFromScroll =
  (): LandingSectionId => {
    const probePosition = window.scrollY + window.innerHeight / 3;

    for (let i = LANDING_SECTION_IDS.length - 1; i >= 0; i--) {
      const sectionId = LANDING_SECTION_IDS[i];
      const section = document.getElementById(sectionId);

      if (section && section.offsetTop <= probePosition) {
        return sectionId;
      }
    }

    return "home";
  };
