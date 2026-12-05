import type { Metadata } from "next";
import Hero3DPreview from "@/components/3d/Hero3DPreview";

export const metadata: Metadata = {
  title: "3D Hero Experiment | Dan's Cans",
  description: "Internal concept preview of an interactive 3D dumpster rental hero.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export default function Page() {
  return <Hero3DPreview />;
}
