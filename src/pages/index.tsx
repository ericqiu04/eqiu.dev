import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import Contact from "@/components/Contact";
import Swarm from "@/components/Swarm";

export default function Home() {
  return (
    <>
      <div className="canvas-dots" aria-hidden />
      <Navbar />
      <Hero />
      <About />
      <ExperienceTimeline />
      <Contact />
      <Swarm />
    </>
  );
}
