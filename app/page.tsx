import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { AuthProvider } from "@/components/AuthProvider";
import GameShowcase from "@/components/GameShowcase";
import Features from "@/components/Features";
import PreRegister from "@/components/PreRegister";
import Studio from "@/components/Studio";
import BuySection from "@/components/BuySection";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <AuthProvider>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <GameShowcase />

        <section id="beta" className="relative py-24">
          <div className="container-px">
            <PreRegister />
          </div>
        </section>

        <Studio />
        <BuySection />
        <FAQ />
      </main>
      <Footer />
    </AuthProvider>
  );
}