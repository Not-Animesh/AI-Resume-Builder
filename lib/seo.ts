import type { Metadata } from "next";

/**
 * Site-wide SEO configuration.
 *
 * ZenithAI is the product name.
 * Keep these values centralized so pages, structured data,
 * social previews and navigation all use the same branding.
 */
export const SITE = {
  name: "ZenithAI",
  url: "https://zenithai.app",
  tagline: "Build a resume that reaches your career peak",

  description:
    "Build a professional, ATS-friendly resume with ZenithAI. Create, customize and export your resume with powerful templates and AI assistance.",

  repo: "https://github.com/Not-Animesh/AI-Resume-Builder",
  author: "Animesh",

  ogImage: "/og-image.png",
} as const;

/**
 * When each page's content was last changed.
 */
export const UPDATED = {
  home: "2026-08-25",
  templates: "2026-08-25",
  privacy: "2026-08-25",
  terms: "2026-08-25",
  cookies: "2026-08-25",
} as const;

/**
 * "2026-08-25" → "25 August 2026"
 */
export function updatedLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

interface PageSeo {
  title: string;
  description: string;
  path?: string;

  /**
   * Legal and utility pages can opt out of search indexing.
   */
  noIndex?: boolean;
}

/**
 * Per-page metadata.
 *
 * The root layout can append the site name through its title template,
 * so individual pages only need to provide their own title.
 */
export function pageMetadata({
  title,
  description,
  path = "",
  noIndex,
}: PageSeo): Metadata {
  const url = `${SITE.url}${path}`;

  return {
    title,
    description,

    alternates: {
      canonical: url,
    },

    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : undefined,

    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url,
      siteName: SITE.name,
      images: [
        {
          url: SITE.ogImage,
          width: 1200,
          height: 630,
          alt: SITE.name,
        },
      ],
      locale: "en_US",
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
      images: [SITE.ogImage],
    },
  };
}

/**
 * Structured data for ZenithAI.
 */
export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",

    name: SITE.name,

    applicationCategory: "BusinessApplication",

    operatingSystem: "Any (web browser)",

    url: SITE.url,

    description: SITE.description,

    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },

    author: {
      "@type": "Person",
      name: SITE.author,
    },

    isAccessibleForFree: true,

    featureList: [
      "Professional resume templates",
      "AI-assisted resume improvement",
      "Live resume preview",
      "PDF export",
      "ATS-friendly resume layouts",
      "Customizable fonts, colors and spacing",
      "Browser-based resume editing",
    ],
  };
}

/**
 * FAQ structured data.
 */
export function faqJsonLd(
  faqs: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",

    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,

      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Breadcrumb structured data.
 */
export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",

      position: index + 1,

      name: item.name,

      item: `${SITE.url}${item.path}`,
    })),
  };
}