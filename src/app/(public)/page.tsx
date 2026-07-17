import { Hero } from "@/components/landing/hero";
import {
  FeaturedChefs,
  PopularCuisines,
  HowItWorks,
  Stats,
  Testimonials,
  CtaBanner,
} from "@/components/landing/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedChefs />
      <PopularCuisines />
      <HowItWorks />
      <Stats />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
