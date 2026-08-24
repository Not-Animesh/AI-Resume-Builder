import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Resume Builder",
  description:
    "Build, customize and export your professional resume with ZenithAI.",
  path: "/builder",
  noIndex: true,
});

export default function BuilderLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}