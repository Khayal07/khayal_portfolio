import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NotFound } from "@/components/NotFound";

export const metadata: Metadata = {
  title: "Page not found | Khayal Ismayilzada",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <NotFound />
      <Footer />
    </>
  );
}
