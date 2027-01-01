import { StrictMode } from "react";
import { Education } from "./components/Education.tsx";
import { Experience } from "./components/Experience.tsx";
import { Hero } from "./components/Hero.tsx";
import { HowIWork } from "./components/HowIWork.tsx";
import { Section } from "./components/Section.tsx";
import { SectionNav } from "./components/SectionNav.tsx";
import { SelectedWork } from "./components/SelectedWork.tsx";
import { resume } from "./content/resume.ts";
import { usePointerLight } from "./pointer.ts";
import { Starfield } from "./Starfield.tsx";

function App() {
  usePointerLight();

  const { contact } = resume;
  return (
    <>
      <Starfield />
      <Hero />
      <SectionNav />
      <main className="main">
        <SelectedWork />
        <Experience />
        <HowIWork />
        <Education />
        <Section id="contact" heading={contact.heading} className="contact">
          <p className="reveal">
            <a className="mailto" href={contact.href}>
              {contact.text}
            </a>
          </p>
        </Section>
      </main>
      <footer className="footer">{resume.footer}</footer>
    </>
  );
}

/**
 * Renders the page for both entries, entryServer.tsx at build time and main.tsx
 * in the browser, so that the tree to hydrate cannot differ from the HTML.
 */
export function Root() {
  return (
    <StrictMode>
      <App />
    </StrictMode>
  );
}
