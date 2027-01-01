import { useRef } from "react";
import { type Project, resume } from "../content/resume.ts";
import { glyphs, icons } from "../icons.tsx";
import { newTab } from "../links.ts";
import { forwardClick } from "../pointer.ts";
import { breakAfterSlashes, withCode } from "../text.tsx";
import { Card } from "./primitives.tsx";
import { Section } from "./Section.tsx";

const { howIWork } = resume;

function ProjectPanel({ project, index }: { project: Project; index: number }) {
  const link = useRef<HTMLAnchorElement>(null);
  const titleId = `project-${index}`;

  return (
    <Card
      tone="purple"
      as="section"
      className="project"
      aria-labelledby={titleId}
      onClick={(event) => {
        forwardClick(event, link.current);
      }}
    >
      <div className="project-text">
        <p className="project-eyebrow">{howIWork.exampleLabel}</p>
        <h3 id={titleId} className="project-name">
          {project.name}
        </h3>
        <p className="project-desc">{withCode(project.description)}</p>
      </div>
      {/* Its text is the address, which print would otherwise repeat. */}
      <a
        ref={link}
        className="project-link shows-address"
        href={project.link.href}
        {...newTab}
      >
        {icons.github}
        <span>{breakAfterSlashes(project.link.text)}</span>
        {glyphs.arrow}
      </a>
    </Card>
  );
}

/**
 * Renders one gold card: the paragraph, and each project as an example of it.
 */
export function HowIWork() {
  return (
    <Section id="how-i-work" heading={howIWork.heading}>
      <Card tone="gold" className="outer how reveal">
        <p className="prose">{howIWork.text}</p>
        <div className="how-examples">
          {howIWork.projects.map((project, index) => (
            <ProjectPanel key={project.name} project={project} index={index} />
          ))}
        </div>
      </Card>
    </Section>
  );
}
