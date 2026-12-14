import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { HeroSlider } from "@/components/site/HeroSlider";
import { MenuSection } from "@/components/site/MenuSection";
import {
  About,
  Burgers,
  FloatingWhatsApp,
  Footer,
  Gallery,
  Locations,
  Noodles,
} from "@/components/site/Sections";

const TITLE = "ABBAI'S BIRIYANI & MANDI RESTAURANT | Biriyani, Mandi & Tandoor";
const DESCRIPTION =
  "Hyderabadi biryani, Chennai style biriyani, chicken mandi and tandoor items from ABBAI'S. Browse the menu and order directly on WhatsApp from our two branches.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "restaurant" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSlider />
        <About />
        <MenuSection />
        <Noodles />
        <Burgers />
        <Gallery />
        <Locations />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
