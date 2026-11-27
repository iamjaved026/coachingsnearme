import { Metadata } from "next";
import { constructMetadata } from "@/config/seo";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = constructMetadata({
  path: "/",
});
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Discovery from "@/components/Discovery";
import BatchWorkspace from "@/components/BatchWorkspace";
import Schedule from "@/components/Schedule";
import Reviews from "@/components/Reviews";
import SearchExperience from "@/components/SearchExperience";
import Trust from "@/components/Trust";
import Founder from "@/components/Founder";
import LaunchRoadmap from "@/components/LaunchRoadmap";
import Download from "@/components/Download";
import Waitlist from "@/components/Waitlist";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-surface overflow-x-hidden">
      <Navbar />
      <Hero />
      <Features />
      <LaunchRoadmap />
      <Discovery />
      <BatchWorkspace />
      <Schedule />
      <Reviews />
      <SearchExperience />
      <Trust />
      <Founder />
      <Download />
      <Waitlist />
      <FAQ />
      <Footer />
    </main>
  );
}
